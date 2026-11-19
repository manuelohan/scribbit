// expo-iap 3.1.30 declares `openiap ~> 1.2.35`, which now resolves to a newer
// pod whose API it no longer matches. Pin the exact version it was built for.
const { withPodfile } = require('expo/config-plugins');

const PIN = "  pod 'openiap', '1.2.35'";

module.exports = function withOpenIapPin(config) {
  return withPodfile(config, (cfg) => {
    if (!cfg.modResults.contents.includes(PIN)) {
      cfg.modResults.contents = cfg.modResults.contents.replace(
        /(target 'Scribbit' do\n)/,
        `$1${PIN}\n`,
      );
    }
    return cfg;
  });
};
