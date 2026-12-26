function resize(source: CanvasImageSource, width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, width, height)
  return canvas
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

// کیفیت را تا رسیدن به حجم مناسب کم می کند
async function encode(canvas: HTMLCanvasElement) {
  let blob!: Blob
  for (const quality of [0.82, 0.7, 0.55]) {
    const result = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', quality))
    if (!result || result.type !== 'image/webp') {
      throw new Error('مرورگر شما از تبدیل به WebP پشتیبانی نمی کند')
    }
    blob = result
    if (result.size <= 300_000) break
  }
  return toBase64(blob)
}

export async function convertToWebp(file: File) {
  if (!file.type.startsWith('image/')) throw new Error('فقط فایل تصویر قبول می شود')

  const source = await createImageBitmap(file)
  const width = Math.min(source.width, 850)
  const height = Math.round((source.height * width) / source.width)
  const big = resize(source, width, height)
  source.close()

  const smallWidth = Math.min(width, 440)
  const small = smallWidth === width ? big : resize(big, smallWidth, Math.round((height * smallWidth) / width))

  return { width, height, small: await encode(small), large: await encode(big) }
}