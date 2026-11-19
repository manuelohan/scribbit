import ExpoModulesCore
import StoreKit
import UIKit

public class PaperLiftModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PaperLift")

    // Runs on the module's background queue: Vision, Core Image and the pixel passes stay off the UI thread.
    AsyncFunction("liftDrawing") { (photoUri: String, viewBox: [Double], options: [String: Any]?) -> [String: Any] in
      let flat = (options?["flat"] as? Bool) ?? false
      guard let url = URL(string: photoUri), url.isFileURL || photoUri.hasPrefix("/") else {
        throw Exception(name: "ERR_LIFT_INPUT", description: "Expected a file URI")
      }
      let fileURL = url.isFileURL ? url : URL(fileURLWithPath: photoUri)
      guard let image = PaperLiftCore.loadImage(url: fileURL) else {
        throw Exception(name: "ERR_LIFT_INPUT", description: "Could not read the photo")
      }
      let started = Date()
      guard let out = PaperLiftCore.lift(image, flat: flat) else {
        return ["confidence": 0, "regionCount": 0, "linesPng": "", "regionsPng": "", "width": 0, "height": 0,
                "bbox": ["x": 0, "y": 0, "width": 0, "height": 0], "source": "none", "ms": 0]
      }
      let dir = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("lift", isDirectory: true)
      try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
      let id = UUID().uuidString
      let linesURL = dir.appendingPathComponent("\(id)-lines.png")
      let regionsURL = dir.appendingPathComponent("\(id)-regions.png")
      guard PaperLiftCore.writePNG(out.lines, to: linesURL), PaperLiftCore.writePNG(out.regions, to: regionsURL) else {
        throw Exception(name: "ERR_LIFT_WRITE", description: "Could not save the lifted drawing")
      }
      _ = viewBox // alignment to the lesson template happens in JS (src/engine/alive/align.ts)
      return [
        "linesPng": linesURL.absoluteString,
        "regionsPng": regionsURL.absoluteString,
        "regionCount": out.regionCount,
        "bbox": ["x": out.bbox.minX, "y": out.bbox.minY, "width": out.bbox.width, "height": out.bbox.height],
        "width": out.width,
        "height": out.height,
        "confidence": out.confidence,
        "source": out.source.rawValue,
        "ms": Int(Date().timeIntervalSince(started) * 1000),
      ]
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
