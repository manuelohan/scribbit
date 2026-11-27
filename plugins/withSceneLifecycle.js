// Adopts the UIScene lifecycle on iOS. Apps linked against the iOS 27 SDK that still create their
// window in application(_:didFinishLaunchingWithOptions:) are stopped at launch by UIKit
// (_UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption). Expo SDK 54's AppDelegate
// template predates that rule, so this plugin:
//   1. writes Info-Scene.plist (Info.plist plus a single-scene UIApplicationSceneManifest) and points
//      the Release configuration at it, and
//   2. moves window creation into a SceneDelegate in Release builds (same Swift file, so the Xcode
//      project needs no new file reference). Deep links arrive through the scene delegate.
// Debug builds keep the old lifecycle: expo-dev-launcher needs a key window during
// didFinishLaunching, and simulator builds use the iOS 26 SDK, where the rule does not apply.
const fs = require('fs');
const path = require('path');
const plist = require('@expo/plist').default;
const { withDangerousMod, withFinalizedMod } = require('expo/config-plugins');

const MARK = '// [withSceneLifecycle]';

const SCENE_DELEGATE = `
${MARK} The window is created per scene (UIScene lifecycle, required by the iOS 27 SDK).
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene,
          let appDelegate = UIApplication.shared.delegate as? AppDelegate,
          let factory = appDelegate.reactNativeFactory else { return }
    let window = UIWindow(windowScene: windowScene)
    self.window = window
    appDelegate.window = window
    factory.startReactNative(withModuleName: "main", in: window, launchOptions: appDelegate.launchOptions)
    if let url = connectionOptions.urlContexts.first?.url {
      _ = RCTLinkingManager.application(UIApplication.shared, open: url, options: [:])
    }
  }

  func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
    guard let url = URLContexts.first?.url else { return }
    _ = RCTLinkingManager.application(UIApplication.shared, open: url, options: [:])
  }
}
`;

function patchAppDelegate(src) {
  if (src.includes(MARK)) return src;
  let out = src.replace(
    /var reactNativeFactory: RCTReactNativeFactory\?\n/,
    'var reactNativeFactory: RCTReactNativeFactory?\n  var launchOptions: [UIApplication.LaunchOptionsKey: Any]?\n',
  );
  // Release: the window comes from the scene delegate. Debug: unchanged (dev launcher needs it now).
  out = out.replace(
    /#if os\(iOS\) \|\| os\(tvOS\)\n(\s*window = UIWindow\(frame: UIScreen\.main\.bounds\)\n\s*factory\.startReactNative\(\n\s*withModuleName: "main",\n\s*in: window,\n\s*launchOptions: launchOptions\)\n)#endif\n/,
    `    self.launchOptions = launchOptions ${MARK} Release: window is created in SceneDelegate\n#if DEBUG && (os(iOS) || os(tvOS))\n$1#endif\n`,
  );
  if (!out.includes('self.launchOptions = launchOptions')) {
    throw new Error('withSceneLifecycle: AppDelegate.swift did not match the Expo SDK 54 template');
  }
  return out + SCENE_DELEGATE;
}

const SCENE_MANIFEST = {
  UIApplicationSupportsMultipleScenes: false,
  UISceneConfigurations: {
    UIWindowSceneSessionRoleApplication: [
      {
        UISceneConfigurationName: 'Default Configuration',
        UISceneDelegateClassName: '$(PRODUCT_MODULE_NAME).SceneDelegate',
      },
    ],
  },
};

/** Points only the app target's Release build configuration at Info-Scene.plist. */
function patchPbxproj(text, name) {
  return text.replace(
    /(\/\* Release \*\/ = \{\s*isa = XCBuildConfiguration;[\s\S]*?)INFOPLIST_FILE = ([^;]*)Info\.plist;([\s\S]*?name = Release;)/,
    (all, a, prefix, b) => (prefix.replace(/"/g, '').trim().startsWith(name) ? `${a}INFOPLIST_FILE = ${prefix}Info-Scene.plist;${b}` : all),
  );
}

module.exports = function withSceneLifecycle(config) {
  config = withDangerousMod(config, [
    'ios',
    (cfg) => {
      const file = path.join(cfg.modRequest.platformProjectRoot, cfg.modRequest.projectName ?? 'Scribbit', 'AppDelegate.swift');
      if (fs.existsSync(file)) fs.writeFileSync(file, patchAppDelegate(fs.readFileSync(file, 'utf8')));
      return cfg;
    },
  ]);
  // After every other mod has written Info.plist and the project file.
  return withFinalizedMod(config, [
    'ios',
    (cfg) => {
      const name = cfg.modRequest.projectName ?? 'Scribbit';
      const dir = path.join(cfg.modRequest.platformProjectRoot, name);
      const info = plist.parse(fs.readFileSync(path.join(dir, 'Info.plist'), 'utf8'));
      delete info.UIApplicationSceneManifest;
      fs.writeFileSync(path.join(dir, 'Info.plist'), plist.build(info));
      fs.writeFileSync(path.join(dir, 'Info-Scene.plist'), plist.build({ ...info, UIApplicationSceneManifest: SCENE_MANIFEST }));
      const pbx = path.join(cfg.modRequest.platformProjectRoot, `${name}.xcodeproj`, 'project.pbxproj');
      const before = fs.readFileSync(pbx, 'utf8');
      const after = patchPbxproj(before, name);
      if (after === before && !before.includes('Info-Scene.plist')) throw new Error('withSceneLifecycle: Release INFOPLIST_FILE not found');
      fs.writeFileSync(pbx, after);
      return cfg;
    },
  ]);
};

module.exports.patchAppDelegate = patchAppDelegate;
