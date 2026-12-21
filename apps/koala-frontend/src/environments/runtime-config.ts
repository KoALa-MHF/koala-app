import { environment } from './environment';

export type RuntimeConfig = Partial<Omit<typeof environment, 'production'>>;

// Frontend, API (/api) and GraphQL (/graphql) are served from the same origin behind the reverse proxy,
// so all URLs can be derived from the current location.
export function deriveConfigFromLocation(origin: string): RuntimeConfig {
  return {
    baseUrl: `${origin}/app`,
    graphqlBaseUrl: origin,
    wsBaseUrl: origin.replace(/^http/, 'ws'),
    samlUrl: `${origin}/api/auth/sso/saml/login`,
    apiUrl: `${origin}/api`,
  };
}

// Optional per-installation overrides, e.g. a second SAML login option.
// The file is mounted into the frontend container next to index.html.
async function fetchConfigFile(): Promise<RuntimeConfig> {
  try {
    const response = await fetch(new URL('config.json', document.baseURI).toString(), { cache: 'no-cache' });
    if (!response.ok) {
      return {};
    }
    const config = await response.json();
    if (typeof config !== 'object' || config === null || Array.isArray(config)) {
      console.warn('config.json must contain a JSON object, using defaults');
      return {};
    }
    return config;
  } catch (error) {
    console.warn('config.json could not be loaded, using defaults', error);
    return {};
  }
}

function isKnownSetting(key: string): boolean {
  return key !== 'production' && key in environment;
}

// Unknown keys (e.g. typos like "showSamlLoginOption") would otherwise be ignored silently.
function pickKnownSettings(config: RuntimeConfig): RuntimeConfig {
  const unknownKeys = Object.keys(config).filter((key) => !isKnownSetting(key));
  if (unknownKeys.length > 0) {
    console.warn(`config.json contains unknown settings, they are ignored: ${unknownKeys.join(', ')}`);
  }
  return Object.fromEntries(Object.entries(config).filter((entry) => isKnownSetting(entry[0])));
}

// In production builds the environment is filled at startup, so one image works for every installation.
// Development builds keep the values from environment.ts.
export async function loadRuntimeConfig(): Promise<void> {
  if (!environment.production) {
    return;
  }

  const settings = pickKnownSettings(await fetchConfigFile());
  Object.assign(environment, deriveConfigFromLocation(window.location.origin), settings);
}
