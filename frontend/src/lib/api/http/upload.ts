/** Utilitas mengubah data URL hasil kompresi frontend menjadi file multipart. */

export function isDataUrl(value: string | undefined): boolean {
  return typeof value === 'string' && value.startsWith('data:')
}

export interface DecodedDataUrl {
  blob: Blob
  filename: string
}

export function dataUrlToBlob(dataUrl: string): DecodedDataUrl {
  const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(dataUrl)

  if (!match) {
    throw new Error('Data gambar tidak valid.')
  }

  const [, rawMime, base64Flag, content = ''] = match
  const mime = rawMime || 'application/octet-stream'
  const isBase64 = Boolean(base64Flag)
  const binary = isBase64 ? atob(content) : decodeURIComponent(content)
  const bytes = new Uint8Array(binary.length)

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }

  const extension = mime.split('/')[1]?.split('+')[0] || 'bin'

  return {
    blob: new Blob([bytes], { type: mime }),
    filename: `avatar.${extension === 'jpeg' ? 'jpg' : extension}`,
  }
}

/** Menambahkan file data URL ke FormData; mengembalikan false bila bukan data URL. */
export function appendDataUrlFile(
  form: FormData,
  field: string,
  value: string | undefined,
): boolean {
  if (!isDataUrl(value)) return false

  const { blob, filename } = dataUrlToBlob(value as string)
  form.append(field, blob, filename)

  return true
}
