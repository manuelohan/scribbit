// macOS harness for PaperLiftCore: lifts every fixture photo and checks confidence, bbox and timing.
// Build and run: modules/paper-lift/tests/run.sh
import CoreGraphics
import Foundation

struct Expected: Decodable {
  let file: String
  let pass: Bool
  let box: [Double]?
}

let dir = URL(fileURLWithPath: CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "fixtures")
let outDir = dir.appendingPathComponent("out")
try? FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
let expected = try! JSONDecoder().decode([Expected].self, from: Data(contentsOf: dir.appendingPathComponent("expected.json")))

var failures = 0
var times: [Double] = []
print(String(format: "%-36@ %6@ %5@ %-10@ %5@ %7@ %6@ %5@  %@", "fixture" as NSString, "conf" as NSString, "want" as NSString, "source" as NSString, "regs" as NSString, "ink%" as NSString, "sharp" as NSString, "ms" as NSString, "result" as NSString))
for e in expected {
  guard let img = PaperLiftCore.loadImage(url: dir.appendingPathComponent(e.file)) else {
    print("cannot load \(e.file)"); failures += 1; continue
  }
  let t0 = Date()
  guard let out = PaperLiftCore.lift(img) else { print("lift failed \(e.file)"); failures += 1; continue }
  let ms = Date().timeIntervalSince(t0) * 1000
  times.append(ms)
  var problems: [String] = []
  let passed = out.confidence >= 0.6
  if passed != e.pass { problems.append(e.pass ? "should pass" : "should fail") }
  if e.pass, let box = e.box {
    let got = [Double(out.bbox.minX) / Double(out.width), Double(out.bbox.minY) / Double(out.height),
               Double(out.bbox.width) / Double(out.width), Double(out.bbox.height) / Double(out.height)]
    let err = zip(got, box).map { abs($0 - $1) }.max() ?? 1
    if err > 0.06 { problems.append(String(format: "bbox off by %.3f (got %.2f %.2f %.2f %.2f, want %.2f %.2f %.2f %.2f)", err, got[0], got[1], got[2], got[3], box[0], box[1], box[2], box[3])) }
    if out.regionCount < 1 { problems.append("no regions") }
  }
  failures += problems.isEmpty ? 0 : 1
  let base = (e.file as NSString).deletingPathExtension
  _ = PaperLiftCore.writePNG(out.lines, to: outDir.appendingPathComponent("\(base)-lines.png"))
  _ = PaperLiftCore.writePNG(out.regions, to: outDir.appendingPathComponent("\(base)-regions.png"))
  print(String(format: "%-36@ %6.3f %5@ %-10@ %5d %7.2f %6.1f %5.0f  %@", e.file as NSString, out.confidence, (e.pass ? "pass" : "fail") as NSString,
               out.source.rawValue as NSString, out.regionCount, (out.metrics["inkRatio"] ?? 0) * 100, out.metrics["sharpness"] ?? 0, ms,
               (problems.isEmpty ? "ok" : problems.joined(separator: "; ")) as NSString))
}
let sorted = times.sorted()
print(String(format: "\n%d/%d fixtures ok · median %.0f ms · max %.0f ms (macOS, -O)", expected.count - failures, expected.count, sorted[sorted.count / 2], sorted.last ?? 0))
exit(failures == 0 ? 0 : 1)
