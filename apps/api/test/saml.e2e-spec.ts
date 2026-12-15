import { SAML } from '@node-saml/node-saml';
import { inflateRawSync } from 'zlib';
import { SamlConfig } from '../src/app/config/config';
import { normalizeSamlConfig } from '../src/app/config/normalize-saml-config';
import { createSamlConfig } from '../src/app/auth/strategies/saml.strategy';

// Raw SAML config as it arrives from the env/file loaders (all values are strings).
const rawSamlConfig = (overrides: Record<string, unknown> = {}) => ({
  issuer: 'koala-test-sp',
  callbackUrl: 'https://koala.example.com/api/auth/saml/callback',
  entryPoint: 'https://idp.example.com/sso',
  cert: 'MIIC-test-cert',
  redirectFrontendUrl: 'https://koala.example.com/login?token=',
  ...overrides,
});

const normalized = (overrides: Record<string, unknown> = {}): SamlConfig => {
  const config = rawSamlConfig(overrides);
  normalizeSamlConfig(config);
  return config as unknown as SamlConfig;
};

// Builds the AuthnRequest exactly as the passport strategy would send it to the IdP
// and returns the decoded XML.
const authnRequestXml = async (config: SamlConfig): Promise<string> => {
  const saml = new SAML(createSamlConfig(config));
  const url = new URL(await saml.getAuthorizeUrlAsync('', undefined, {}));
  const samlRequest = url.searchParams.get('SAMLRequest');
  return inflateRawSync(Buffer.from(samlRequest, 'base64')).toString('utf-8');
};

describe('SAML disableRequestedAuthnContext', () => {
  describe('normalizeSamlConfig', () => {
    it.each([
      [
        'true',
        true,
      ],
      [
        true,
        true,
      ],
      [
        'false',
        false,
      ],
      [
        false,
        false,
      ],
      [
        undefined,
        false,
      ],
    ])('maps %p to %p', (input, expected) => {
      expect(normalized({ disableRequestedAuthnContext: input }).disableRequestedAuthnContext).toBe(expected);
    });

    it('leaves an absent (optional) second SAML config untouched', () => {
      expect(() => normalizeSamlConfig(undefined)).not.toThrow();
    });
  });

  describe('createSamlConfig', () => {
    it.each([
      true,
      false,
    ])('passes disableRequestedAuthnContext=%p through to the SAML options', (value) => {
      const options = createSamlConfig(normalized({ disableRequestedAuthnContext: String(value) }));
      expect(options.disableRequestedAuthnContext).toBe(value);
    });
  });

  describe('generated AuthnRequest', () => {
    it('includes RequestedAuthnContext by default', async () => {
      const xml = await authnRequestXml(normalized());
      expect(xml).toContain('samlp:RequestedAuthnContext');
    });

    it('includes the configured authnContext class when not disabled', async () => {
      const authnContext = 'urn:oasis:names:tc:SAML:2.0:ac:classes:Kerberos';
      const xml = await authnRequestXml(normalized({ authnContext }));
      expect(xml).toContain('samlp:RequestedAuthnContext');
      expect(xml).toContain(authnContext);
    });

    it('omits RequestedAuthnContext when disableRequestedAuthnContext is "true"', async () => {
      const xml = await authnRequestXml(normalized({ disableRequestedAuthnContext: 'true' }));
      expect(xml).toContain('samlp:AuthnRequest');
      expect(xml).not.toContain('RequestedAuthnContext');
    });
  });
});
