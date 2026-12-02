export const AVATAR_ACCEPT = 'image/png,image/jpeg,image/webp'

/** Batas ukuran berkas sebelum dikompresi di browser. */
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024

const DATA_URL_PATTERN = /^data:image\/(png|jpeg|webp);base64,/

/** True bila string avatar berasal dari unggahan demo (data URL), bukan preset. */
export function isUploadedAvatar(value: string): boolean {
  return DATA_URL_PATTERN.test(value)
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Foto gagal dibaca.'))
    }
    reader.onerror = () => reject(new Error('Foto gagal dibaca.'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Foto tidak bisa dibuka.'))
    image.src = src
  })
}

/**
 * Membaca berkas foto lalu mengecilkannya agar aman disimpan di localStorage
 * Phase 1. Hasilnya berupa data URL; Phase 2 akan menggantinya dengan upload API.
 */
export async function toAvatarDataUrl(file: File, maxSize = 512): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Pilih berkas gambar (JPG, PNG, atau WebP).')
  }

  if (file.size > AVATAR_MAX_BYTES) {
    throw new Error('Ukuran foto maksimal 2 MB.')
  }

  const original = await readAsDataUrl(file)
  const image = await loadImage(original)
  const scale = Math.min(1, maxSize / Math.max(image.width, image.height))
  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  if (!context) return original

  context.drawImage(image, 0, 0, width, height)

  // JPEG lebih kecil untuk foto; PNG dipertahankan bila mengandung transparansi.
  const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
  return canvas.toDataURL(outputType, 0.85)
}
