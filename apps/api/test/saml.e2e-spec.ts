import { SAML } from '@node-saml/node-saml';
import { inflateRawSync } from 'zlib';
import { execFileSync } from 'child_process';
import { mkdtempSync, readFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { SignedXml } from 'xml-crypto';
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

    it.each([
      [
        undefined,
        true,
      ],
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
    ])('maps rejectReplayedAssertions %p to %p', (input, expected) => {
      expect(normalized({ rejectReplayedAssertions: input }).rejectReplayedAssertions).toBe(expected);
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

describe('SAML response validation', () => {
  const idpIssuer = 'https://idp.example.com';
  let idp: { key: string; cert: string };
  let otherIdp: { key: string; cert: string };

  // Generates a throwaway key pair and self-signed certificate for a fake identity provider.
  const createIdp = () => {
    const dir = mkdtempSync(join(tmpdir(), 'koala-saml-'));
    try {
      execFileSync(
        'openssl',
        [
          'req',
          '-x509',
          '-newkey',
          'rsa:2048',
          '-nodes',
          '-days',
          '1',
          '-subj',
          '/CN=koala-test-idp',
          '-keyout',
          join(dir, 'key.pem'),
          '-out',
          join(dir, 'cert.pem'),
        ],
        { stdio: 'ignore' }
      );
      return {
        key: readFileSync(join(dir, 'key.pem'), 'utf-8'),
        cert: readFileSync(join(dir, 'cert.pem'), 'utf-8'),
      };
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };

  // The certificate as it is usually configured: base64 only, without PEM header and footer.
  const base64Cert = (pem: string) => pem.replace(/-----(BEGIN|END) CERTIFICATE-----|\s/g, '');

  beforeAll(() => {
    idp = createIdp();
    otherIdp = createIdp();
  });

  const responseXml = (
    options: { uid?: string; mail?: string; notOnOrAfter?: Date; extraAssertion?: string } = {}
  ): string => {
    const config = rawSamlConfig();
    const now = new Date();
    const notBefore = new Date(now.getTime() - 60_000).toISOString();
    const notOnOrAfter = (options.notOnOrAfter ?? new Date(now.getTime() + 5 * 60_000)).toISOString();
    return (
      `<samlp:Response xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion" ID="_response" Version="2.0" IssueInstant="${now.toISOString()}" Destination="${
        config.callbackUrl
      }">` +
      `<saml:Issuer>${idpIssuer}</saml:Issuer>` +
      `<samlp:Status><samlp:StatusCode Value="urn:oasis:names:tc:SAML:2.0:status:Success"/></samlp:Status>` +
      (options.extraAssertion ?? '') +
      `<saml:Assertion ID="_assertion" Version="2.0" IssueInstant="${now.toISOString()}">` +
      `<saml:Issuer>${idpIssuer}</saml:Issuer>` +
      `<saml:Subject>` +
      `<saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress">${
        options.mail ?? 'jane@example.com'
      }</saml:NameID>` +
      `<saml:SubjectConfirmation Method="urn:oasis:names:tc:SAML:2.0:cm:bearer">` +
      `<saml:SubjectConfirmationData NotOnOrAfter="${notOnOrAfter}" Recipient="${config.callbackUrl}"/>` +
      `</saml:SubjectConfirmation>` +
      `</saml:Subject>` +
      `<saml:Conditions NotBefore="${notBefore}" NotOnOrAfter="${notOnOrAfter}">` +
      `<saml:AudienceRestriction><saml:Audience>${config.issuer}</saml:Audience></saml:AudienceRestriction>` +
      `</saml:Conditions>` +
      `<saml:AuthnStatement AuthnInstant="${now.toISOString()}">` +
      `<saml:AuthnContext><saml:AuthnContextClassRef>urn:oasis:names:tc:SAML:2.0:ac:classes:PasswordProtectedTransport</saml:AuthnContextClassRef></saml:AuthnContext>` +
      `</saml:AuthnStatement>` +
      `<saml:AttributeStatement>` +
      `<saml:Attribute Name="uid"><saml:AttributeValue>${
        options.uid ?? 'jane'
      }</saml:AttributeValue></saml:Attribute>` +
      `<saml:Attribute Name="mail"><saml:AttributeValue>${
        options.mail ?? 'jane@example.com'
      }</saml:AttributeValue></saml:Attribute>` +
      `<saml:Attribute Name="givenName"><saml:AttributeValue>Jane</saml:AttributeValue></saml:Attribute>` +
      `<saml:Attribute Name="sn"><saml:AttributeValue>Doe</saml:AttributeValue></saml:Attribute>` +
      `</saml:AttributeStatement>` +
      `</saml:Assertion>` +
      `</samlp:Response>`
    );
  };

  // Signs the assertion with id "_assertion", the way most identity providers do.
  const signAssertion = (xml: string, signer = idp): string => {
    const sig = new SignedXml({
      privateKey: signer.key,
      publicCert: signer.cert,
      canonicalizationAlgorithm: 'http://www.w3.org/2001/10/xml-exc-c14n#',
      signatureAlgorithm: 'http://www.w3.org/2001/04/xmldsig-more#rsa-sha256',
    });
    sig.addReference({
      xpath: "//*[@ID='_assertion']",
      transforms: [
        'http://www.w3.org/2000/09/xmldsig#enveloped-signature',
        'http://www.w3.org/2001/10/xml-exc-c14n#',
      ],
      digestAlgorithm: 'http://www.w3.org/2001/04/xmlenc#sha256',
    });
    sig.computeSignature(xml, {
      location: { reference: "//*[@ID='_assertion']/*[local-name(.)='Issuer']", action: 'after' },
    });
    return sig.getSignedXml();
  };

  const createSaml = (overrides: Record<string, unknown> = {}) =>
    new SAML(createSamlConfig(normalized({ cert: base64Cert(idp.cert), ...overrides })));

  const post = (saml: SAML, xml: string) =>
    saml.validatePostResponseAsync({ SAMLResponse: Buffer.from(xml).toString('base64') });

  const validate = (xml: string, overrides: Record<string, unknown> = {}) => post(createSaml(overrides), xml);

  it('accepts a signed response and returns the attributes used for the user', async () => {
    const { profile } = await validate(signAssertion(responseXml()));
    expect(profile.issuer).toBe(idpIssuer);
    expect(profile.uid).toBe('jane');
    expect(profile.mail).toBe('jane@example.com');
    expect(profile.givenName).toBe('Jane');
    expect(profile.sn).toBe('Doe');
  });

  it('accepts the certificate in PEM format as well', async () => {
    const { profile } = await validate(signAssertion(responseXml()), { cert: idp.cert });
    expect(profile.uid).toBe('jane');
  });

  it('rejects an unsigned response', async () => {
    await expect(validate(responseXml())).rejects.toThrow('Invalid signature');
  });

  it('rejects a response signed by another identity provider', async () => {
    await expect(validate(signAssertion(responseXml(), otherIdp))).rejects.toThrow('Invalid signature');
  });

  it('rejects a response whose attributes were changed after signing', async () => {
    const tampered = signAssertion(responseXml()).replace(
      '<saml:AttributeValue>jane</saml:AttributeValue>',
      '<saml:AttributeValue>admin</saml:AttributeValue>'
    );
    expect(tampered).toContain('admin');
    await expect(validate(tampered)).rejects.toThrow('Invalid signature');
  });

  it('rejects an unsigned assertion placed next to a signed one', async () => {
    const injected = responseXml({ uid: 'admin', mail: 'admin@example.com' })
      .replace(/^.*?(<saml:Assertion .*<\/saml:Assertion>).*$/, '$1')
      .replace('ID="_assertion"', 'ID="_injected"');
    await expect(validate(signAssertion(responseXml({ extraAssertion: injected })))).rejects.toThrow(
      'Invalid signature: multiple assertions'
    );
  });

  it('rejects a signed response that is submitted a second time', async () => {
    const saml = createSaml();
    const signed = signAssertion(responseXml());
    await expect(post(saml, signed)).resolves.toBeDefined();
    await expect(post(saml, signed)).rejects.toThrow('has already been received');
  });

  it('accepts a resubmitted response when rejectReplayedAssertions is "false"', async () => {
    const saml = createSaml({ rejectReplayedAssertions: 'false' });
    const signed = signAssertion(responseXml());
    await expect(post(saml, signed)).resolves.toBeDefined();
    await expect(post(saml, signed)).resolves.toBeDefined();
  });

  it('rejects an expired assertion', async () => {
    const expired = responseXml({ notOnOrAfter: new Date(Date.now() - 60_000) });
    await expect(validate(signAssertion(expired))).rejects.toThrow(/no valid subject confirmation/i);
  });
});
