// Draws scan codes (QR) with macOS's own CoreImage, then reads each one back to prove it says what it should.
// Usage: swift scripts/qr.swift <text> <out.png> [<text> <out.png> ...]
// Run by scripts/build-quote-qr.mjs on a Mac. The finished pictures are committed, so the host never runs this.
import Foundation
import CoreImage
import AppKit

let args = Array(CommandLine.arguments.dropFirst())
guard !args.isEmpty, args.count % 2 == 0 else { fputs("usage: qr.swift <text> <out.png> [...]\n", stderr); exit(2) }
let context = CIContext()
let detector = CIDetector(ofType: CIDetectorTypeQRCode, context: context, options: [CIDetectorAccuracy: CIDetectorAccuracyHigh])!

for index in stride(from: 0, to: args.count, by: 2) {
  let text = args[index], out = args[index + 1]
  guard let filter = CIFilter(name: "CIQRCodeGenerator") else { fputs("No QR generator on this Mac.\n", stderr); exit(1) }
  filter.setValue(text.data(using: .utf8), forKey: "inputMessage")
  filter.setValue("M", forKey: "inputCorrectionLevel")
  guard let code = filter.outputImage else { fputs("Could not draw \(text)\n", stderr); exit(1) }
  // Ten crisp pixels per module, on a white field four modules wide all round (the quiet zone scanners expect).
  let scale: CGFloat = 10, quiet: CGFloat = 4 * scale
  let crisp = code.samplingNearest().transformed(by: CGAffineTransform(scaleX: scale, y: scale))
  let moved = crisp.transformed(by: CGAffineTransform(translationX: quiet - crisp.extent.minX, y: quiet - crisp.extent.minY))
  let field = CGRect(x: 0, y: 0, width: crisp.extent.width + 2 * quiet, height: crisp.extent.height + 2 * quiet)
  let picture = moved.composited(over: CIImage(color: .white).cropped(to: field))
  guard let cg = context.createCGImage(picture, from: field),
        let png = NSBitmapImageRep(cgImage: cg).representation(using: .png, properties: [:]) else { fputs("Could not save \(out)\n", stderr); exit(1) }
  try png.write(to: URL(fileURLWithPath: out))
  // Read it back.
  let read = detector.features(in: CIImage(cgImage: cg)).compactMap { ($0 as? CIQRCodeFeature)?.messageString }
  guard read == [text] else { fputs("The code in \(out) reads back as \(read), not \(text)\n", stderr); exit(3) }
  print("\(Int(field.width)) px  \(out)")
}
