import { TypedConfigModule, fileLoader, selectConfig, dotenvLoader } from 'nest-typed-config';
import { Config, DatabaseConfig, MailConfig, SamlConfig, AuthConfig } from './config';
import { plainToClass } from 'class-transformer';
import { validateSync } from 'class-validator';
import { normalizeSamlConfig } from './normalize-saml-config';

// The config file (.env.yaml, .env.json, ...) is optional: the config can also come from a .env file
// or from environment variables alone. nest-typed-config fails on a missing file since 2.8, so only
// that case is ignored here; a config file that cannot be read still stops the app.
const optionalFileLoader = () => {
  const load = fileLoader();
  return () => {
    try {
      return load();
    } catch (error) {
      if (error instanceof Error && error.message === 'Failed to find configuration file.') {
        return {};
      }
      throw error;
    }
  };
};

export const ConfigModule = TypedConfigModule.forRoot({
  schema: Config,
  load: [
    optionalFileLoader(),
    dotenvLoader({
      separator: '__',
    }),
  ],
  validate: (rawConfig: any) => {
    const config = plainToClass(Config, rawConfig);
    const schemaErrors = validateSync(config, {
      forbidUnknownValues: true,
      whitelist: true,
    });

    if (schemaErrors.length) {
      throw new Error(TypedConfigModule.getConfigErrorMessage(schemaErrors));
    }

    return config as Config;
  },
  normalize(config) {
    // Mail
    config.mail.port = parseInt(config.mail.port, 10);

    // Database
    const synchronizeDB = config.database.synchronize;
    config.database.synchronize = synchronizeDB === 'true' || synchronizeDB === true;
    const dropSchemaDB = config.database.dropSchema;
    config.database.dropSchema = dropSchemaDB === 'true' || dropSchemaDB === true;
    // SAML
    normalizeSamlConfig(config.saml);

    // SAML Option (for the second SAML provider)
    normalizeSamlConfig(config.samlOption);

    return config;
  },
});

export const config = selectConfig(ConfigModule, Config);
export const databaseConfig = selectConfig(ConfigModule, DatabaseConfig);
export const mailConfig = selectConfig(ConfigModule, MailConfig);
export const samlConfig = selectConfig(ConfigModule, SamlConfig);
export const authConfig = selectConfig(ConfigModule, AuthConfig);
