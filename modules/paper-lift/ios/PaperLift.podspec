Pod::Spec.new do |s|
  s.name           = 'PaperLift'
  s.version        = '1.0.0'
  s.summary        = 'On-device drawing lift for Scribbit'
  s.description    = 'Finds a pencil drawing on paper, lifts the lines and labels the regions, all on device.'
  s.author         = 'FlyMe Studio'
  s.homepage       = 'https://flyme.click'
  s.platforms      = { :ios => '17.0' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.frameworks     = 'Vision', 'CoreImage', 'StoreKit'
  # The pixel passes are tight loops: optimise them even in Debug builds.
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES', 'SWIFT_OPTIMIZATION_LEVEL' => '-O', 'SWIFT_COMPILATION_MODE' => 'wholemodule' }
  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
