import CoreGraphics
import CoreImage
import Foundation
import ImageIO
import Vision

// Platform-neutral core of the paper lift (no UIKit), so the same file is compiled into the
// iOS module and into the macOS test harness in modules/paper-lift/tests.

public enum PaperSource: String {
  case document, rectangle, brightQuad, none, flat
}

public struct LiftOutput {
  public let lines: CGImage
  public let regions: CGImage
  public let regionCount: Int
  /// Drawing bounds in output pixels.
  public let bbox: CGRect
  public let width: Int
  public let height: Int
  public let confidence: Double
  public let source: PaperSource
  public let metrics: [String: Double]
}

public enum PaperLiftCore {
  static let context = CIContext(options: [.cacheIntermediates: false])

  // MARK: Loading

  public static func loadImage(url: URL) -> CIImage? {
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
          let cg = CGImageSourceCreateImageAtIndex(src, 0, nil) else { return nil }
    let props = CGImageSourceCopyPropertiesAtIndex(src, 0, nil) as? [CFString: Any]
    let raw = (props?[kCGImagePropertyOrientation] as? UInt32) ?? 1
    return CIImage(cgImage: cg).oriented(CGImagePropertyOrientation(rawValue: raw) ?? .up)
  }

  static func scaled(_ image: CIImage, maxSide: CGFloat) -> CIImage {
    let e = image.extent
    let s = min(1, maxSide / max(e.width, e.height))
    let moved = image.transformed(by: CGAffineTransform(translationX: -e.origin.x, y: -e.origin.y))
    guard s < 1 else { return moved }
    let f = CIFilter(name: "CILanczosScaleTransform")!
    f.setValue(moved, forKey: kCIInputImageKey)
    f.setValue(s, forKey: kCIInputScaleKey)
    f.setValue(1.0, forKey: kCIInputAspectRatioKey)
    return f.outputImage!
  }

  // MARK: Paper detection

  struct Quad {
    var tl: CGPoint, tr: CGPoint, bl: CGPoint, br: CGPoint
  }

  static func detectPaper(_ image: CIImage) -> (Quad?, PaperSource) {
    let size = image.extent.size
    let handler = VNImageRequestHandler(ciImage: image, options: [:])
    func quad(_ r: VNRectangleObservation) -> Quad {
      func p(_ n: CGPoint) -> CGPoint { CGPoint(x: n.x * size.width, y: n.y * size.height) }
      return Quad(tl: p(r.topLeft), tr: p(r.topRight), bl: p(r.bottomLeft), br: p(r.bottomRight))
    }
    func area(_ r: VNRectangleObservation) -> CGFloat { r.boundingBox.width * r.boundingBox.height }

    let doc = VNDetectDocumentSegmentationRequest()
    if (try? handler.perform([doc])) != nil, let r = doc.results?.first, r.confidence > 0.6, area(r) > 0.12 {
      return (quad(r), .document)
    }
    let rect = VNDetectRectanglesRequest()
    rect.minimumAspectRatio = 0.3
    rect.maximumAspectRatio = 1.0
    rect.minimumSize = 0.3
    rect.minimumConfidence = 0.6
    rect.quadratureTolerance = 35
    rect.maximumObservations = 1
    if (try? handler.perform([rect])) != nil, let r = rect.results?.first, area(r) > 0.12 {
      return (quad(r), .rectangle)
    }
    if let q = brightQuad(image) { return (q, .brightQuad) }
    return (nil, .none)
  }

  /// Fallback: the bounding box of the largest bright blob (white paper on a darker table).
  static func brightQuad(_ image: CIImage) -> Quad? {
    let small = scaled(image, maxSide: 256)
    guard let (lum, w, h) = grayscale(small) else { return nil }
    let threshold = otsu(lum)
    var mask = [UInt8](repeating: 0, count: w * h)
    for i in 0..<(w * h) where lum[i] > max(threshold, 150) { mask[i] = 1 }
    let (labels, areas) = components(mask, w, h, value: 1, eight: false)
    guard let best = areas.enumerated().dropFirst().max(by: { $0.element < $1.element }),
          Double(best.element) > Double(w * h) * 0.18,
          Double(best.element) < Double(w * h) * 0.97 else { return nil }
    var minX = w, minY = h, maxX = 0, maxY = 0
    for y in 0..<h {
      for x in 0..<w where labels[y * w + x] == Int32(best.offset) {
        minX = min(minX, x); maxX = max(maxX, x); minY = min(minY, y); maxY = max(maxY, y)
      }
    }
    let sx = image.extent.width / CGFloat(w)
    let sy = image.extent.height / CGFloat(h)
    // Grayscale rows run top-down; CIImage y runs bottom-up.
    let left = CGFloat(minX) * sx, right = CGFloat(maxX + 1) * sx
    let top = image.extent.height - CGFloat(minY) * sy, bottom = image.extent.height - CGFloat(maxY + 1) * sy
    return Quad(tl: CGPoint(x: left, y: top), tr: CGPoint(x: right, y: top), bl: CGPoint(x: left, y: bottom), br: CGPoint(x: right, y: bottom))
  }

  static func corrected(_ image: CIImage, _ q: Quad) -> CIImage {
    let f = CIFilter(name: "CIPerspectiveCorrection")!
    f.setValue(image, forKey: kCIInputImageKey)
    f.setValue(CIVector(cgPoint: q.tl), forKey: "inputTopLeft")
    f.setValue(CIVector(cgPoint: q.tr), forKey: "inputTopRight")
    f.setValue(CIVector(cgPoint: q.bl), forKey: "inputBottomLeft")
    f.setValue(CIVector(cgPoint: q.br), forKey: "inputBottomRight")
    let out = f.outputImage!
    return out.transformed(by: CGAffineTransform(translationX: -out.extent.origin.x, y: -out.extent.origin.y))
  }

  // MARK: Pixels

  /// 8-bit luminance, rows top-down.
  static func grayscale(_ image: CIImage) -> ([UInt8], Int, Int)? {
    let w = Int(image.extent.width.rounded()), h = Int(image.extent.height.rounded())
    guard w > 8, h > 8, let cg = context.createCGImage(image, from: CGRect(x: 0, y: 0, width: w, height: h)) else { return nil }
    var buf = [UInt8](repeating: 255, count: w * h)
    let ok = buf.withUnsafeMutableBytes { ptr -> Bool in
      guard let ctx = CGContext(data: ptr.baseAddress, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w,
                                space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.none.rawValue) else { return false }
      ctx.interpolationQuality = .high
      ctx.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))
      return true
    }
    return ok ? (buf, w, h) : nil
  }

  static func otsu(_ lum: [UInt8]) -> UInt8 {
    var hist = [Int](repeating: 0, count: 256)
    for v in lum { hist[Int(v)] += 1 }
    let total = Double(lum.count)
    var sum = 0.0
    for i in 0..<256 { sum += Double(i * hist[i]) }
    var sumB = 0.0, wB = 0.0, best = 0.0, threshold = 127
    for t in 0..<256 {
      wB += Double(hist[t])
      if wB == 0 { continue }
      let wF = total - wB
      if wF == 0 { break }
      sumB += Double(t * hist[t])
      let mB = sumB / wB, mF = (sum - sumB) / wF
      let between = wB * wF * (mB - mF) * (mB - mF)
      if between > best { best = between; threshold = t }
    }
    return UInt8(threshold)
  }

  /// Connected components of pixels equal to `value`. Labels start at 1; areas[0] is unused.
  static func components(_ mask: [UInt8], _ w: Int, _ h: Int, value: UInt8, eight: Bool) -> ([Int32], [Int]) {
    var labels = [Int32](repeating: 0, count: w * h)
    var areas = [0]
    var stack = [Int]()
    stack.reserveCapacity(4096)
    var next: Int32 = 1
    for start in 0..<(w * h) where mask[start] == value && labels[start] == 0 {
      labels[start] = next
      stack.append(start)
      var area = 0
      while let i = stack.popLast() {
        area += 1
        let x = i % w, y = i / w
        for dy in -1...1 {
          for dx in -1...1 where dx != 0 || dy != 0 {
            if !eight && dx != 0 && dy != 0 { continue }
            let nx = x + dx, ny = y + dy
            if nx < 0 || ny < 0 || nx >= w || ny >= h { continue }
            let j = ny * w + nx
            if mask[j] == value && labels[j] == 0 {
              labels[j] = next
              stack.append(j)
            }
          }
        }
      }
      areas.append(area)
      next += 1
    }
    return (labels, areas)
  }

  static func morph(_ mask: [UInt8], _ w: Int, _ h: Int, dilate: Bool) -> [UInt8] {
    var out = mask
    for y in 0..<h {
      for x in 0..<w {
        let i = y * w + x
        if dilate ? mask[i] == 1 : mask[i] == 0 { continue }
        var hit = false
        for dy in -1...1 where !hit {
          for dx in -1...1 {
            let nx = x + dx, ny = y + dy
            if nx < 0 || ny < 0 || nx >= w || ny >= h { continue }
            if dilate ? mask[ny * w + nx] == 1 : mask[ny * w + nx] == 0 { hit = true; break }
          }
        }
        if hit { out[i] = dilate ? 1 : 0 }
      }
    }
    return out
  }

  /// Zhang-Suen thinning inside `box`: the lines' one-pixel centre lines.
  static func skeleton(_ mask: [UInt8], _ w: Int, _ h: Int, box: (Int, Int, Int, Int)) -> [UInt8] {
    var s = mask
    let x0 = max(1, box.0 - 1), y0 = max(1, box.1 - 1), x1 = min(w - 2, box.2 + 1), y1 = min(h - 2, box.3 + 1)
    guard x0 <= x1, y0 <= y1 else { return s }
    var changed = true
    var kill = [Int]()
    while changed {
      changed = false
      for pass in 0..<2 {
        kill.removeAll(keepingCapacity: true)
        for y in y0...y1 {
          for x in x0...x1 {
            let i = y * w + x
            if s[i] == 0 { continue }
            // Neighbours clockwise from north (plain locals: no allocation per pixel).
            let n0 = Int(s[i - w]), n1 = Int(s[i - w + 1]), n2 = Int(s[i + 1]), n3 = Int(s[i + w + 1])
            let n4 = Int(s[i + w]), n5 = Int(s[i + w - 1]), n6 = Int(s[i - 1]), n7 = Int(s[i - w - 1])
            let b = n0 + n1 + n2 + n3 + n4 + n5 + n6 + n7
            if b < 2 || b > 6 { continue }
            var a = 0
            if n0 == 0 && n1 == 1 { a += 1 }
            if n1 == 0 && n2 == 1 { a += 1 }
            if n2 == 0 && n3 == 1 { a += 1 }
            if n3 == 0 && n4 == 1 { a += 1 }
            if n4 == 0 && n5 == 1 { a += 1 }
            if n5 == 0 && n6 == 1 { a += 1 }
            if n6 == 0 && n7 == 1 { a += 1 }
            if n7 == 0 && n0 == 1 { a += 1 }
            if a != 1 { continue }
            if pass == 0 {
              if n0 * n2 * n4 != 0 || n2 * n4 * n6 != 0 { continue }
            } else {
              if n0 * n2 * n6 != 0 || n0 * n4 * n6 != 0 { continue }
            }
            kill.append(i)
          }
        }
        for i in kill { s[i] = 0 }
        if !kill.isEmpty { changed = true }
      }
    }
    return s
  }

  /// Gap bridges: from every open line end to the nearest line within `reach` that is a real
  /// shortcut (more than three times further away along the line itself, or on another line).
  /// Closes the loop a child left open without sealing the gaps between separate shapes.
  static func bridges(_ line: [UInt8], _ w: Int, _ h: Int, box: (Int, Int, Int, Int), reach: Int) -> [(Int, Int)] {
    let sk = skeleton(line, w, h, box: box)
    let x0 = max(1, box.0), y0 = max(1, box.1), x1 = min(w - 2, box.2), y1 = min(h - 2, box.3)
    guard x0 <= x1, y0 <= y1 else { return [] }
    let ring = [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]
    var ends = [Int]()
    for y in y0...y1 {
      for x in x0...x1 {
        let i = y * w + x
        if sk[i] == 1 {
          var c = 0
          for d in ring { c += Int(sk[i + d]) }
          if c == 1 { ends.append(i) }
        }
      }
    }
    if ends.count > 600 { return [] } // Noise, not a drawing.
    let limit = Int32(reach * 3)
    var dist = [Int32](repeating: -1, count: w * h)
    var touched = [Int]()
    var queue = [Int]()
    var out = [(Int, Int)]()
    for e in ends {
      // Distances along the centre line from this end, up to three reaches.
      for i in touched { dist[i] = -1 }
      touched.removeAll(keepingCapacity: true)
      queue.removeAll(keepingCapacity: true)
      dist[e] = 0; touched.append(e); queue.append(e)
      var head = 0
      while head < queue.count {
        let i = queue[head]; head += 1
        if dist[i] >= limit { continue }
        let ix = i % w, iy = i / w
        if ix < 1 || iy < 1 || ix > w - 2 || iy > h - 2 { continue }
        for d in ring where sk[i + d] == 1 && dist[i + d] < 0 {
          dist[i + d] = dist[i] + 1; touched.append(i + d); queue.append(i + d)
        }
      }
      let ex = e % w, ey = e / w
      var best = -1, bestD2 = Int.max
      for y in max(0, ey - reach)...min(h - 1, ey + reach) {
        for x in max(0, ex - reach)...min(w - 1, ex + reach) {
          let j = y * w + x
          if sk[j] == 0 { continue }
          let d2 = (x - ex) * (x - ex) + (y - ey) * (y - ey)
          if d2 < 4 || d2 > reach * reach || d2 >= bestD2 { continue }
          let g = dist[j]
          if g >= 0 && Double(g) <= 3 * Double(d2).squareRoot() { continue }
          best = j; bestD2 = d2
        }
      }
      if best >= 0 { out.append((e, best)) }
    }
    return out
  }

  /// Draws a three-pixel-wide straight wall between two pixels.
  static func stamp(_ mask: inout [UInt8], _ w: Int, _ h: Int, _ a: Int, _ b: Int) {
    let ax = Double(a % w), ay = Double(a / w), bx = Double(b % w), by = Double(b / w)
    let steps = max(1, Int(max(abs(bx - ax), abs(by - ay))))
    for s in 0...steps {
      let t = Double(s) / Double(steps)
      let x = Int((ax + (bx - ax) * t).rounded()), y = Int((ay + (by - ay) * t).rounded())
      for (dx, dy) in [(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)] {
        let nx = x + dx, ny = y + dy
        if nx >= 0 && ny >= 0 && nx < w && ny < h { mask[ny * w + nx] = 1 }
      }
    }
  }

  /// Local mean over a (2r+1)² window via an integral image.
  static func localMean(_ lum: [UInt8], _ w: Int, _ h: Int, r: Int) -> [Float] {
    var integral = [Int](repeating: 0, count: (w + 1) * (h + 1))
    for y in 0..<h {
      var row = 0
      for x in 0..<w {
        row += Int(lum[y * w + x])
        integral[(y + 1) * (w + 1) + x + 1] = integral[y * (w + 1) + x + 1] + row
      }
    }
    var out = [Float](repeating: 0, count: w * h)
    for y in 0..<h {
      let y0 = max(0, y - r), y1 = min(h, y + r + 1)
      for x in 0..<w {
        let x0 = max(0, x - r), x1 = min(w, x + r + 1)
        let s = integral[y1 * (w + 1) + x1] - integral[y0 * (w + 1) + x1] - integral[y1 * (w + 1) + x0] + integral[y0 * (w + 1) + x0]
        out[y * w + x] = Float(s) / Float((x1 - x0) * (y1 - y0))
      }
    }
    return out
  }

  static func laplacianVariance(_ lum: [UInt8], _ w: Int, _ h: Int) -> Double {
    var sum = 0.0, sum2 = 0.0, n = 0.0
    var y = 1
    while y < h - 1 {
      var x = 1
      while x < w - 1 {
        let i = y * w + x
        let v = Double(lum[i - w]) + Double(lum[i + w]) + Double(lum[i - 1]) + Double(lum[i + 1]) - 4 * Double(lum[i])
        sum += v; sum2 += v * v; n += 1
        x += 2
      }
      y += 2
    }
    guard n > 0 else { return 0 }
    let mean = sum / n
    return sum2 / n - mean * mean
  }

  static func ramp(_ v: Double, _ lo: Double, _ hi: Double) -> Double {
    if v <= lo { return 0 }
    if v >= hi { return 1 }
    return (v - lo) / (hi - lo)
  }

  // MARK: Lift

  /// - Parameter flat: the input is already a clean drawing (an on-screen Skia snapshot); skip paper detection.
  /// 2048 px on the long side keeps a child's drawing sharp when the stage shows it large (1024 looked soft).
  public static func lift(_ input: CIImage, flat: Bool = false, maxSide: CGFloat = 2048) -> LiftOutput? {
    let work = scaled(input, maxSide: 3000)
    var source = PaperSource.flat
    var paper = work
    if !flat {
      let (q, s) = detectPaper(work)
      source = s
      if let q { paper = corrected(work, q) }
    }
    paper = scaled(paper, maxSide: maxSide)
    guard let (lum, w, h) = grayscale(paper) else { return nil }
    let total = w * h

    // Adaptive threshold: pencil is darker than the paper around it.
    let r = max(12, max(w, h) / 36)
    let mean = localMean(lum, w, h, r: r)
    let margin = flat ? 0 : max(4, Int(Double(min(w, h)) * 0.025))
    var line = [UInt8](repeating: 0, count: total)
    for y in margin..<(h - margin) {
      for x in margin..<(w - margin) {
        let i = y * w + x
        let m = mean[i]
        if Float(lum[i]) < m - max(14, m * 0.11) { line[i] = 1 }
      }
    }
    // Close small gaps, then drop specks of paper grain.
    line = morph(morph(line, w, h, dilate: true), w, h, dilate: false)
    let (lineLabels, lineAreas) = components(line, w, h, value: 1, eight: true)
    let speck = max(24, Int(Double(total) * 0.00005))
    // Bounds per component, to spot paper edges and shadows left by an imperfect crop.
    var cMinX = [Int](repeating: Int.max, count: lineAreas.count), cMaxX = [Int](repeating: -1, count: lineAreas.count)
    var cMinY = [Int](repeating: Int.max, count: lineAreas.count), cMaxY = [Int](repeating: -1, count: lineAreas.count)
    for i in 0..<total {
      let l = Int(lineLabels[i])
      if l == 0 { continue }
      let x = i % w, y = i / w
      if x < cMinX[l] { cMinX[l] = x }
      if x > cMaxX[l] { cMaxX[l] = x }
      if y < cMinY[l] { cMinY[l] = y }
      if y > cMaxY[l] { cMaxY[l] = y }
    }
    let band = margin + 3
    var keptComponents = 0
    var droppedEdges = 0
    var keep = [Bool](repeating: false, count: lineAreas.count)
    for k in 1..<lineAreas.count where lineAreas[k] >= speck {
      let touches = cMinX[k] <= band || cMinY[k] <= band || cMaxX[k] >= w - 1 - band || cMaxY[k] >= h - 1 - band
      let spans = Double(cMaxX[k] - cMinX[k]) > Double(w) * 0.6 || Double(cMaxY[k] - cMinY[k]) > Double(h) * 0.6
      if !flat && touches && spans {
        droppedEdges += 1
        continue
      }
      keep[k] = true
      keptComponents += 1
    }
    var ink = 0
    var minX = w, minY = h, maxX = -1, maxY = -1
    var contrast = 0.0
    for i in 0..<total {
      let l = Int(lineLabels[i])
      if l > 0 && keep[l] {
        ink += 1
        let x = i % w, y = i / w
        minX = min(minX, x); maxX = max(maxX, x); minY = min(minY, y); maxY = max(maxY, y)
        contrast += Double(max(0, mean[i] - Float(lum[i]))) / Double(max(1, mean[i]))
      } else {
        line[i] = 0
      }
    }

    // Lines: ink colour, alpha from the original darkness so the pencil texture survives.
    var rgba = [UInt8](repeating: 0, count: total * 4)
    for i in 0..<total where line[i] == 1 {
      let dark = Double(max(0, mean[i] - Float(lum[i]))) / Double(max(1, mean[i]))
      let a = min(255, max(110, Int(dark * 255 * 2.2)))
      rgba[i * 4] = 0x2B; rgba[i * 4 + 1] = 0x25; rgba[i * 4 + 2] = 0x20; rgba[i * 4 + 3] = UInt8(a)
    }
    // Soft edge: the faint pixels just outside each kept line keep their own darkness as alpha, so the
    // lines stay anti-aliased instead of stair-stepped when the figure is scaled up.
    let ring = morph(line, w, h, dilate: true)
    for i in 0..<total where ring[i] == 1 && line[i] == 0 {
      let dark = Double(max(0, mean[i] - Float(lum[i]))) / Double(max(1, mean[i]))
      let a = min(200, Int(dark * 255 * 2.2))
      if a < 10 { continue }
      rgba[i * 4] = 0x2B; rgba[i * 4 + 1] = 0x25; rgba[i * 4 + 2] = 0x20; rgba[i * 4 + 3] = UInt8(a)
    }

    // Regions: enclosed paper areas. Open line ends are bridged to nearby lines (a child's loop
    // rarely closes), and lines grow one pixel to seal pencil gaps. Bridges never show as ink.
    var walls = line
    if maxX >= 0 {
      // Bridges are found on a half-size mask for large lifts: same result, a fraction of the time.
      let f = max(w, h) > 1300 ? 2 : 1
      let sw = (w + f - 1) / f, sh = (h + f - 1) / f
      var small = line
      if f > 1 {
        small = [UInt8](repeating: 0, count: sw * sh)
        for i in 0..<total where line[i] == 1 { small[(i / w / f) * sw + (i % w) / f] = 1 }
      }
      let reach = min(80, max(10, Int(Double(max(maxX - minX, maxY - minY) / f) * 0.075)))
      for (a, b) in bridges(small, sw, sh, box: (minX / f, minY / f, maxX / f, maxY / f), reach: reach) {
        let ax = min(w - 1, (a % sw) * f + f / 2), ay = min(h - 1, (a / sw) * f + f / 2)
        let bx = min(w - 1, (b % sw) * f + f / 2), by = min(h - 1, (b / sw) * f + f / 2)
        stamp(&walls, w, h, ay * w + ax, by * w + bx)
        // A second, offset wall keeps the bridge watertight at full size (offset by coordinates, so it never wraps a row).
        if f > 1 { stamp(&walls, w, h, min(h - 1, ay + 1) * w + min(w - 1, ax + 1), min(h - 1, by + 1) * w + min(w - 1, bx + 1)) }
      }
    }
    let sealed = morph(walls, w, h, dilate: true)
    let (regLabels, regAreas) = components(sealed, w, h, value: 0, eight: false)
    var touchesBorder = [Bool](repeating: false, count: regAreas.count)
    for x in 0..<w { touchesBorder[Int(regLabels[x])] = true; touchesBorder[Int(regLabels[(h - 1) * w + x])] = true }
    for y in 0..<h { touchesBorder[Int(regLabels[y * w])] = true; touchesBorder[Int(regLabels[y * w + w - 1])] = true }
    let minRegion = max(60, Int(Double(total) * 0.0004))
    var regionId = [Int](repeating: 0, count: regAreas.count)
    var regionCount = 0
    for k in 1..<regAreas.count where !touchesBorder[k] && regAreas[k] >= minRegion {
      regionCount += 1
      regionId[k] = regionCount
    }
    var regionPx = [Int](repeating: 0, count: total)
    for i in 0..<total { regionPx[i] = regionId[Int(regLabels[i])] }
    // Enclosed specks too small to be a region (a sliver beside a bridge) join their neighbour.
    var grow = sealed
    for i in 0..<total where sealed[i] == 0 && regionPx[i] == 0 && !touchesBorder[Int(regLabels[i])] { grow[i] = 1 }
    // Grow regions under the lines and into those specks so fills meet the pencil without white seams.
    // The last passes stay off the ink: they only close the band a bridge leaves, never cross a line.
    for pass in 0..<12 {
      var grown = regionPx
      for y in 1..<(h - 1) {
        for x in 1..<(w - 1) {
          let i = y * w + x
          if regionPx[i] != 0 || grow[i] == 0 || (pass >= 4 && line[i] == 1) { continue }
          let n = [regionPx[i - 1], regionPx[i + 1], regionPx[i - w], regionPx[i + w]].first { $0 != 0 }
          if let n { grown[i] = n }
        }
      }
      regionPx = grown
    }
    var regionRGBA = [UInt8](repeating: 0, count: total * 4)
    for i in 0..<total where regionPx[i] != 0 {
      regionRGBA[i * 4] = UInt8(regionPx[i] & 0xFF)
      regionRGBA[i * 4 + 1] = UInt8((regionPx[i] >> 8) & 0xFF)
      regionRGBA[i * 4 + 2] = 0
      regionRGBA[i * 4 + 3] = 255
    }

    // Confidence: paper found, a sane amount of ink, a drawing of real size, sharp enough, not noise.
    let inkRatio = Double(ink) / Double(total)
    let bboxArea = maxX >= 0 ? Double((maxX - minX + 1) * (maxY - minY + 1)) / Double(total) : 0
    let sharp = laplacianVariance(lum, w, h)
    let meanContrast = ink > 0 ? contrast / Double(ink) : 0
    let paperScore: Double = [.document: 1, .rectangle: 0.97, .brightQuad: 0.9, .none: 0.8, .flat: 1][source] ?? 0.8
    let inkScore = ramp(inkRatio, 0.0012, 0.004) * (1 - ramp(inkRatio, 0.22, 0.35))
    let sizeScore = ramp(bboxArea, 0.01, 0.05)
    let sharpScore = flat ? 1 : ramp(sharp, 6, 22)
    let contrastScore = ramp(meanContrast, 0.12, 0.22)
    let noiseScore = 1 - ramp(Double(keptComponents), 160, 400)
    // A child's drawing almost always encloses something to colour.
    let regionScore = regionCount > 0 ? 1.0 : 0.5
    let confidence = paperScore * inkScore * sizeScore * sharpScore * max(contrastScore, 0.5) * noiseScore * regionScore

    guard let linesImage = makeImage(rgba, w, h), let regionsImage = makeImage(regionRGBA, w, h) else { return nil }
    let bbox = maxX >= 0 ? CGRect(x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1) : .zero
    return LiftOutput(
      lines: linesImage, regions: regionsImage, regionCount: regionCount, bbox: bbox,
      width: w, height: h, confidence: (confidence * 1000).rounded() / 1000, source: source,
      metrics: [
        "inkRatio": inkRatio, "bboxArea": bboxArea, "sharpness": sharp, "contrast": meanContrast,
        "components": Double(keptComponents), "paperScore": paperScore, "droppedEdges": Double(droppedEdges),
      ]
    )
  }

  static func makeImage(_ rgba: [UInt8], _ w: Int, _ h: Int) -> CGImage? {
    let data = Data(rgba) as CFData
    guard let provider = CGDataProvider(data: data) else { return nil }
    return CGImage(width: w, height: h, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: w * 4,
                   space: CGColorSpaceCreateDeviceRGB(),
                   bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.last.rawValue),
                   provider: provider, decode: nil, shouldInterpolate: false, intent: .defaultIntent)
  }

  public static func writePNG(_ image: CGImage, to url: URL) -> Bool {
    guard let dest = CGImageDestinationCreateWithURL(url as CFURL, "public.png" as CFString, 1, nil) else { return false }
    CGImageDestinationAddImage(dest, image, nil)
    return CGImageDestinationFinalize(dest)
  }
}
