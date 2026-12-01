import Vision; import CoreImage; import AppKit
let a = CommandLine.arguments // in out x y w h (top-left origin)
let img = CIImage(contentsOf: URL(fileURLWithPath: a[1]))!
let H = img.extent.height
let x = Double(a[3])!, y = Double(a[4])!, w = Double(a[5])!, h = Double(a[6])!
let crop = img.cropped(to: CGRect(x: x, y: H - y - h, width: w, height: h)).transformed(by: CGAffineTransform(translationX: -x, y: -(H - y - h)))
let ctx = CIContext()
let cg = ctx.createCGImage(crop, from: CGRect(x:0,y:0,width:w,height:h))!
let req = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(cgImage: cg)
try handler.perform([req])
guard let r = req.results?.first else { print("none"); exit(1) }
print("instances", r.allInstances.count)
let buf = try r.generateMaskedImage(ofInstances: r.allInstances, from: handler, croppedToInstancesExtent: false)
let out = CIImage(cvPixelBuffer: buf)
try ctx.writePNGRepresentation(of: out, to: URL(fileURLWithPath: a[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
