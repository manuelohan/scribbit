import type { ConfigContext, ExpoConfig } from 'expo/config';

const CAMERA_PURPOSE =
  "Scribbit uses the camera only to photograph your child's drawing. Photos stay on this device.";
const PHOTOS_ADD_PURPOSE =
  "Scribbit saves your child's drawings to Photos only when a grown-up asks it to.";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Scribbit',
  slug: 'scribbit',
  owner: 'manuelohan',
  version: '1.0.0',
  scheme: 'scribbit',
  orientation: 'default',
  userInterfaceStyle: 'light',
  icon: './assets/icon.png',
  newArchEnabled: true,
  splash: {
    image: './assets/brand/splash-bunny.png',
    resizeMode: 'contain',
    backgroundColor: '#FFC94D',
  },
  ios: {
    bundleIdentifier: 'click.flyme.scribbit',
    buildNumber: '1',
    supportsTablet: true,
    requireFullScreen: false,
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      CFBundleDevelopmentRegion: 'en',
      CFBundleAllowMixedLocalizations: true,
      UISupportedInterfaceOrientations: ['UIInterfaceOrientationPortrait'],
      'UISupportedInterfaceOrientations~ipad': [
        'UIInterfaceOrientationPortrait',
        'UIInterfaceOrientationPortraitUpsideDown',
        'UIInterfaceOrientationLandscapeLeft',
        'UIInterfaceOrientationLandscapeRight',
      ],
      ITSAppUsesNonExemptEncryption: false,
      // Lets drawing and animations run at 120 Hz on ProMotion iPhones (iPad gets it by default).
      CADisableMinimumFrameDurationOnPhone: true,
    },
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyTrackingDomains: [],
      NSPrivacyCollectedDataTypes: [],
      NSPrivacyAccessedAPITypes: [
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
          NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp',
          NSPrivacyAccessedAPITypeReasons: ['C617.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace',
          NSPrivacyAccessedAPITypeReasons: ['E174.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime',
          NSPrivacyAccessedAPITypeReasons: ['35F9.1'],
        },
      ],
    },
  },
  android: {
    package: 'click.flyme.scribbit',
    versionCode: 1,
    edgeToEdgeEnabled: true,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#6EC3F5',
    },
    permissions: ['android.permission.CAMERA'],
    blockedPermissions: [
      'android.permission.RECORD_AUDIO',
      'android.permission.READ_MEDIA_AUDIO',
      'android.permission.READ_MEDIA_VIDEO',
      'android.permission.READ_MEDIA_IMAGES',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.ACCESS_MEDIA_LOCATION',
      'android.permission.READ_MEDIA_VISUAL_USER_SELECTED',
      'android.permission.SYSTEM_ALERT_WINDOW',
      'com.google.android.gms.permission.AD_ID',
    ],
  },
  locales: {
    en: './locales/app/en.json',
    de: './locales/app/de.json',
    ja: './locales/app/ja.json',
  },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-localization',
    'expo-sqlite',
    'expo-iap',
    './plugins/withOpenIapPin',
    './plugins/withStoreKitConfig',
    './plugins/withSceneLifecycle',
    ['expo-audio', { microphonePermission: false, recordAudioAndroid: false }],
    [
      'expo-camera',
      { cameraPermission: CAMERA_PURPOSE, microphonePermission: false, recordAudioAndroid: false },
    ],
    [
      'expo-media-library',
      {
        photosPermission: false,
        savePhotosPermission: PHOTOS_ADD_PURPOSE,
        isAccessMediaLocationEnabled: false,
        granularPermissions: [],
      },
    ],
    [
      'expo-splash-screen',
      { image: './assets/brand/splash-bunny.png', imageWidth: 280, backgroundColor: '#FFC94D' },
    ],
    './plugins/withSplashBackdrop',
    [
      'expo-build-properties',
      { ios: { deploymentTarget: '17.0' }, android: { minSdkVersion: 26 } },
    ],
  ],
  experiments: { typedRoutes: true },
  extra: {
    eas: { projectId: process.env.EAS_PROJECT_ID },
    tinyTintsAppId: '6817941941',
  },
});
