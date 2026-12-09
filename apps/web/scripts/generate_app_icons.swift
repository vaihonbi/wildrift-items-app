import CoreGraphics
import CoreText
import Foundation
import ImageIO
import UniformTypeIdentifiers

let output = URL(fileURLWithPath: CommandLine.arguments[1])
let sizes = [16, 32, 180, 192, 512]

for size in sizes {
    let dimension = CGFloat(size)
    let colorSpace = CGColorSpaceCreateDeviceRGB()
    guard let context = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: size * 4, space: colorSpace, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { continue }

    context.setFillColor(CGColor(red: 0.847, green: 0.953, blue: 0.416, alpha: 1))
    context.addPath(CGPath(roundedRect: CGRect(x: 0, y: 0, width: dimension, height: dimension), cornerWidth: dimension * 0.23, cornerHeight: dimension * 0.23, transform: nil))
    context.fillPath()

    let font = CTFontCreateWithName("SFProDisplay-Bold" as CFString, dimension * 0.30, nil)
    let attributes: [NSAttributedString.Key: Any] = [
        NSAttributedString.Key(rawValue: kCTFontAttributeName as String): font,
        NSAttributedString.Key(rawValue: kCTForegroundColorAttributeName as String): CGColor(red: 0.098, green: 0.125, blue: 0.078, alpha: 1),
    ]
    let text = NSAttributedString(string: "WR", attributes: attributes)
    let line = CTLineCreateWithAttributedString(text)
    let bounds = CTLineGetBoundsWithOptions(line, [])
    context.textPosition = CGPoint(x: (dimension - bounds.width) / 2 - bounds.minX, y: (dimension - bounds.height) / 2 - bounds.minY)
    CTLineDraw(line, context)

    guard let image = context.makeImage() else { continue }
    let filename = size == 180 ? "apple-touch-icon.png" : "icon-\(size).png"
    let url = output.appendingPathComponent(filename)
    guard let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else { continue }
    CGImageDestinationAddImage(destination, image, nil)
    CGImageDestinationFinalize(destination)
}
