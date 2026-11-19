import ExpoModulesCore
import StoreKit
import UIKit

public class PaperLiftModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PaperLift")

    AsyncFunction("liftDrawing") { (photoUri: String, viewBox: [Double]) -> [String: Any] in
      throw Exception(name: "ERR_NOT_READY", description: "liftDrawing lands in M4")
    }

    // Apple's in-app App Store sheet. Only ever called from behind the grown-ups gate.
    AsyncFunction("presentStoreProduct") { (appId: String, promise: Promise) in
      guard let root = Self.topViewController() else {
        promise.resolve(false)
        return
      }
      let controller = SKStoreProductViewController()
      controller.delegate = StoreSheetDelegate.shared
      controller.loadProduct(withParameters: [SKStoreProductParameterITunesItemIdentifier: appId]) { loaded, _ in
        DispatchQueue.main.async {
          if loaded {
            root.present(controller, animated: true)
          }
          promise.resolve(loaded)
        }
      }
    }.runOnQueue(.main)
  }

  static func topViewController() -> UIViewController? {
    let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    var top = scenes.flatMap { $0.windows }.first { $0.isKeyWindow }?.rootViewController
    while let presented = top?.presentedViewController { top = presented }
    return top
  }
}

final class StoreSheetDelegate: NSObject, SKStoreProductViewControllerDelegate {
  static let shared = StoreSheetDelegate()
  func productViewControllerDidFinish(_ viewController: SKStoreProductViewController) {
    viewController.dismiss(animated: true)
  }
}
