export const normalizeSamlConfig = (samlConfig) => {
  if (samlConfig) {
    samlConfig.wantAuthnResponseSigned =
      samlConfig.wantAuthnResponseSigned === 'true' || samlConfig.wantAuthnResponseSigned === true;
    samlConfig.wantAssertionsSigned =
      samlConfig.wantAssertionsSigned === 'true' || samlConfig.wantAssertionsSigned === true;
    samlConfig.disableRequestedAuthnContext =
      samlConfig.disableRequestedAuthnContext === 'true' || samlConfig.disableRequestedAuthnContext === true;
    samlConfig.identifierFormat = samlConfig.identifierFormat === 'null' ? null : samlConfig.identifierFormat;
    samlConfig.acceptedClockSkewMs =
      typeof samlConfig.acceptedClockSkewMs !== 'undefined' ? parseInt(samlConfig.acceptedClockSkewMs, 10) : undefined;
  }
};
