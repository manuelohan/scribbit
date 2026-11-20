// Copies store/Products.storekit into the iOS project and points the Scribbit scheme's Run
// action at it, so purchases can be tested locally in Xcode without App Store Connect.
const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

module.exports = function withStoreKitConfig(config) {
  return withDangerousMod(config, [
    'ios',
    (cfg) => {
      const root = cfg.modRequest.projectRoot;
      const iosRoot = cfg.modRequest.platformProjectRoot;
      const src = path.join(root, 'store', 'Products.storekit');
      if (!fs.existsSync(src)) return cfg;
      fs.copyFileSync(src, path.join(iosRoot, 'Products.storekit'));
      const scheme = path.join(iosRoot, 'Scribbit.xcodeproj', 'xcshareddata', 'xcschemes', 'Scribbit.xcscheme');
      if (fs.existsSync(scheme)) {
        let xml = fs.readFileSync(scheme, 'utf8');
        if (!xml.includes('StoreKitConfigurationFileReference')) {
          xml = xml.replace(
            /(<LaunchAction[\s\S]*?>)/,
            '$1\n      <StoreKitConfigurationFileReference\n         identifier = "../Products.storekit">\n      </StoreKitConfigurationFileReference>',
          );
          fs.writeFileSync(scheme, xml);
        }
      }
      return cfg;
    },
  ]);
};
