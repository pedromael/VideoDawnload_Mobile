const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withLocalApiCleartext(config) {
  return withAndroidManifest(config, (modConfig) => {
    const application = modConfig.modResults.manifest.application?.[0];
    if (!application) {
      throw new Error('Android application element was not found in the manifest.');
    }

    if (process.env.EXPO_PUBLIC_ALLOW_CLEARTEXT_API === 'true') {
      application.$['android:usesCleartextTraffic'] = 'true';
    } else {
      delete application.$['android:usesCleartextTraffic'];
    }

    return modConfig;
  });
};
