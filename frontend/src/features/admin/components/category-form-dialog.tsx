import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'

import { Alert, Button, Dialog, FormField, Input, Textarea } from '@/components/ui'
import { ApiError, repositories } from '@/lib/api'
import type { Category } from '@/lib/api/types'

export interface CategoryFormDialogProps {
  open: boolean
  /** `null` berarti kategori baru. */
  category: Category | null
  onClose: () => void
  onSaved: (category: Category, mode: 'create' | 'edit') => void
}

interface FormErrors {
  name?: string
  description?: string
}

const LIMITS = { nameMin: 3, nameMax: 60, descriptionMin: 10, descriptionMax: 200 }

export function CategoryFormDialog({ open, category, onClose, onSaved }: CategoryFormDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    // Form diisi ulang setiap dialog dibuka agar sisa isian tidak terbawa.
    // oxlint-disable-next-line react/set-state-in-effect
    setName(category?.name ?? '')
    // oxlint-disable-next-line react/set-state-in-effect
    setDescription(category?.description ?? '')
    // oxlint-disable-next-line react/set-state-in-effect
    setErrors({})
    // oxlint-disable-next-line react/set-state-in-effect
    setFormError(null)
  }, [open, category])

  function validate(): FormErrors {
    const next: FormErrors = {}
    const trimmedName = name.trim()
    const trimmedDescription = description.trim()

    if (trimmedName.length < LIMITS.nameMin || trimmedName.length > LIMITS.nameMax) {
      next.name = `Nama kategori harus ${LIMITS.nameMin}–${LIMITS.nameMax} karakter.`
    }

    if (
      trimmedDescription.length < LIMITS.descriptionMin ||
      trimmedDescription.length > LIMITS.descriptionMax
    ) {
      next.description = `Deskripsi harus ${LIMITS.descriptionMin}–${LIMITS.descriptionMax} karakter.`
    }

    return next
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitting) return

    const nextErrors = validate()
    setErrors(nextErrors)
    setFormError(null)

    if (Object.keys(nextErrors).length > 0) {
      document
        .getElementById(nextErrors.name ? 'admin-category-name' : 'admin-category-description')
        ?.focus()
      return
    }

    setSubmitting(true)

    try {
      const saved = category
        ? await repositories.categories.update(category.id, {
            name: name.trim(),
            description: description.trim(),
          })
        : await repositories.categories.create({
            name: name.trim(),
            description: description.trim(),
          })

      onSaved(saved, category ? 'edit' : 'create')
    } catch (cause) {
      if (cause instanceof ApiError && cause.fields) {
        setErrors({
          name: cause.fields.name,
          description: cause.fields.description,
        })
        document.getElementById('admin-category-name')?.focus()
      } else {
        setFormError(cause instanceof Error ? cause.message : 'Kategori gagal disimpan. Coba lagi.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!submitting) onClose()
      }}
      title={category ? 'Ubah kategori' : 'Tambah kategori'}
      size="md"
      footer={
        <>
          <Button variant="secondary" disabled={submitting} onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="admin-category-form" loading={submitting}>
            {category ? 'Simpan perubahan' : 'Simpan kategori'}
          </Button>
        </>
      }
    >
      <form
        id="admin-category-form"
        className="flex flex-col gap-4"
        noValidate
        onSubmit={handleSubmit}
      >
        {formError ? (
          <Alert tone="danger" title="Kategori gagal disimpan">
            {formError}
          </Alert>
        ) : null}

        <FormField
          id="admin-category-name"
          label="Nama kategori"
          required
          error={errors.name}
          hint={`${LIMITS.nameMin}–${LIMITS.nameMax} karakter.`}
        >
          <Input
            value={name}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              setName(event.target.value)
              setErrors((previous) => ({ ...previous, name: undefined }))
            }}
            maxLength={LIMITS.nameMax}
            disabled={submitting}
            placeholder="Contoh: Kue tradisional"
          />
        </FormField>

        <FormField
          id="admin-category-description"
          label="Deskripsi"
          required
          error={errors.description}
          hint={`${LIMITS.descriptionMin}–${LIMITS.descriptionMax} karakter.`}
        >
          <Textarea
            value={description}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
              setDescription(event.target.value)
              setErrors((previous) => ({ ...previous, description: undefined }))
            }}
            maxLength={LIMITS.descriptionMax}
            rows={3}
            disabled={submitting}
            placeholder="Jelaskan jenis masakan pada kategori ini."
          />
        </FormField>

        {category ? (
          <p className="text-small text-muted">
            Slug saat ini: <span className="font-bold text-brown">{category.slug}</span>
          </p>
        ) : (
          <p className="text-small text-muted">
            Slug dibuat otomatis dari nama dan dijaga tetap unik.
          </p>
        )}
      </form>
    </Dialog>
  )
}
