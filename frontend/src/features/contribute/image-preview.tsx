import { X } from 'lucide-react'

import { Button, FileInput } from '@/components/ui'

export interface ImagePreviewProps {
  previewUrl: string | null
  disabled?: boolean
  onFile: (file: File | null) => void
  onClear: () => void
}

/** Pratinjau foto lokal tanpa mengunggah ke server. */
export function ImagePreview({ previewUrl, disabled, onFile, onClear }: ImagePreviewProps) {
  return (
    <div className="flex flex-col gap-3">
      {previewUrl ? (
        <div className="flex flex-col gap-3 rounded-md border border-border bg-white p-3 sm:flex-row sm:items-center">
          <img
            src={previewUrl}
            alt="Pratinjau foto resep"
            className="aspect-[4/3] w-full rounded-sm bg-surface object-cover sm:w-48"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className="text-small text-muted">
              Pratinjau ini hanya tersimpan di browser. Foto besar mungkin disimpan sebagai
              ilustrasi bawaan pada mode demo.
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={disabled}
              onClick={onClear}
              className="self-start"
            >
              <X aria-hidden="true" className="h-4 w-4" />
              Hapus foto
            </Button>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-md border border-border bg-white">
          <img
            src="/media/recipes/placeholder.svg"
            alt="Ilustrasi foto resep belum dipilih"
            className="aspect-[4/3] w-full object-cover sm:max-h-56"
          />
        </div>
      )}

      <FileInput
        id="share-image"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        maxSize={5 * 1024 * 1024}
        disabled={disabled}
        onFile={onFile}
      />
      <p className="text-small text-muted">Format JPG, JPEG, atau PNG. Maksimal 5 MB.</p>
    </div>
  )
}
