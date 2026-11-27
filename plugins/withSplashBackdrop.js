// Puts the full-bleed sunburst (assets/brand/splash-backdrop.png) behind the native iOS splash logo,
// so the still launch screen already has the animated splash's background and the hand-off to it
// never changes colour. expo-splash-screen on SDK 54 only centres an image on a colour; this adds a
// second, aspect-fill image view under the logo, pinned to the screen edges (not the safe area).
// Android 12+ allows only a centred icon on a colour, so Android keeps the plain honey launch.
const fs = require('fs');
const path = require('path');
const { withFinalizedMod } = require('expo/config-plugins');

const IMAGE = 'SplashScreenBackdrop';
const VIEW_ID = 'SCRIBBIT-Backdrop';
const SIZE = 2400;

module.exports = function withSplashBackdrop(config) {
  return withFinalizedMod(config, [
    'ios',
    (cfg) => {
      const root = cfg.modRequest.projectRoot;
      const appDir = path.join(cfg.modRequest.platformProjectRoot, cfg.modRequest.projectName);
      const src = path.join(root, 'assets', 'brand', 'splash-backdrop.png');
      const storyboard = path.join(appDir, 'SplashScreen.storyboard');
      if (!fs.existsSync(src) || !fs.existsSync(storyboard)) return cfg;

      const set = path.join(appDir, 'Images.xcassets', `${IMAGE}.imageset`);
      fs.mkdirSync(set, { recursive: true });
      fs.copyFileSync(src, path.join(set, 'image.png'));
      fs.writeFileSync(path.join(set, 'Contents.json'), JSON.stringify({
        images: [{ idiom: 'universal', filename: 'image.png', scale: '1x' }],
        info: { version: 1, author: 'expo' },
      }, null, 2));

      let xml = fs.readFileSync(storyboard, 'utf8');
      if (xml.includes(VIEW_ID)) return cfg;
      const view = `<imageView id="${VIEW_ID}" userLabel="SplashScreenBackdrop" image="${IMAGE}" contentMode="scaleAspectFill" clipsSubviews="true" userInteractionEnabled="false" translatesAutoresizingMaskIntoConstraints="false">
                                <rect key="frame" x="0.0" y="0.0" width="393" height="852"/>
                            </imageView>
                            `;
      xml = xml.replace(/(<subviews>\s*)(<imageView id="EXPO-SplashScreen")/, `$1${view}$2`);
      const pins = ['top', 'bottom', 'leading', 'trailing'].map((a) =>
        `<constraint firstItem="${VIEW_ID}" firstAttribute="${a}" secondItem="EXPO-ContainerView" secondAttribute="${a}" id="${VIEW_ID}-${a}"/>`,
      ).join('\n                            ');
      xml = xml.replace(/(<constraints>\s*)/, `$1${pins}\n                            `);
      xml = xml.replace(/(<resources>\s*)/, `$1<image name="${IMAGE}" width="${SIZE}" height="${SIZE}"/>\n        `);
      if (!xml.includes(VIEW_ID) || !xml.includes(`${VIEW_ID}-top`)) throw new Error('withSplashBackdrop: storyboard layout changed');
      fs.writeFileSync(storyboard, xml);
      return cfg;
    },
  ]);
};
