import AVFoundation
let mimes = AVURLAsset.audiovisualMIMETypes()
print("total MIME", mimes.count)
print("webm:", mimes.filter { $0.lowercased().contains("webm") })
print("mp4:", mimes.filter { $0.lowercased().contains("mp4") })
print("mpegurl (HLS):", mimes.filter { $0.lowercased().contains("mpegurl") })
