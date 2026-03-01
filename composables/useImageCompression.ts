import imageCompression from 'browser-image-compression'

export interface CompressOptions {
  quality?: number
  maxSizeMB?: number
  maxWidthOrHeight?: number
}

export function useImageCompression() {
  const defaultOptions: CompressOptions = {
    quality: 0.85,
    maxSizeMB: 1,
    maxWidthOrHeight: 1920
  }

  async function compressFile(
    file: File,
    options: CompressOptions = {}
  ): Promise<File> {
    const opts = { ...defaultOptions, ...options }
    return imageCompression(file, {
      maxSizeMB: opts.maxSizeMB ?? 1,
      maxWidthOrHeight: opts.maxWidthOrHeight ?? 1920,
      initialQuality: opts.quality ?? 0.85,
      useWebWorker: true
    })
  }

  function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
  }

  return { compressFile, formatBytes }
}
