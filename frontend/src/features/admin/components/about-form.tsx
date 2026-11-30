import { Plus, Trash2 } from 'lucide-react'
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'

import {
  Alert,
  Button,
  Card,
  FormField,
  IconButton,
  Input,
  Textarea,
  useToast,
} from '@/components/ui'
import { repositories } from '@/lib/api'
import type { AboutContent } from '@/lib/api/types'

export interface AboutFormProps {
  about: AboutContent
  onSaved: (about: AboutContent) => void
}

interface ValueDraft {
  title: string
  description: string
}

interface FormErrors {
  title?: string
  intro?: string
  story?: string
  values: { title?: string; description?: string }[]
}

const LIMITS = {
  titleMin: 3,
  titleMax: 80,
  introMin: 10,
  introMax: 240,
  storyMin: 10,
  storyMax: 400,
  valueTitleMin: 2,
  valueTitleMax: 40,
  valueDescriptionMin: 5,
  valueDescriptionMax: 160,
  maxValues: 6,
}

function toStoryText(story: string[]): string {
  return story.join('\n\n')
}

function fromStoryText(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0)
}

function emptyErrors(): FormErrors {
  return { values: [] }
}

/** Form edit konten Tentang Kami: judul, cerita, dan nilai. */
export function AboutForm({ about, onSaved }: AboutFormProps) {
  const { toast } = useToast()
  const [title, setTitle] = useState(about.title)
  const [intro, setIntro] = useState(about.intro)
  const [story, setStory] = useState(toStoryText(about.story))
  const [values, setValues] = useState<ValueDraft[]>(
    about.values.map((value) => ({ title: value.title, description: value.description })),
  )
  const [errors, setErrors] = useState<FormErrors>(emptyErrors)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    setTitle(about.title)
    // oxlint-disable-next-line react/set-state-in-effect
    setIntro(about.intro)
    // oxlint-disable-next-line react/set-state-in-effect
    setStory(toStoryText(about.story))
    // oxlint-disable-next-line react/set-state-in-effect
    setValues(about.values.map((value) => ({ title: value.title, description: value.description })))
    // oxlint-disable-next-line react/set-state-in-effect
    setErrors(emptyErrors())
  }, [about])

  function validate(): FormErrors {
    const next = emptyErrors()
    const trimmedTitle = title.trim()
    const trimmedIntro = intro.trim()
    const paragraphs = fromStoryText(story)

    if (trimmedTitle.length < LIMITS.titleMin || trimmedTitle.length > LIMITS.titleMax) {
      next.title = `Judul harus ${LIMITS.titleMin}–${LIMITS.titleMax} karakter.`
    }

    if (trimmedIntro.length < LIMITS.introMin || trimmedIntro.length > LIMITS.introMax) {
      next.intro = `Ringkasan harus ${LIMITS.introMin}–${LIMITS.introMax} karakter.`
    }

    if (paragraphs.length === 0) {
      next.story = 'Cerita wajib diisi minimal satu paragraf.'
    } else if (
      paragraphs.some(
        (paragraph) => paragraph.length < LIMITS.storyMin || paragraph.length > LIMITS.storyMax,
      )
    ) {
      next.story = `Setiap paragraf cerita harus ${LIMITS.storyMin}–${LIMITS.storyMax} karakter.`
    }

    if (values.length === 0) {
      next.values = [{ title: 'Tambahkan minimal satu nilai.' }]
    } else {
      next.values = values.map((value) => {
        const valueErrors: { title?: string; description?: string } = {}
        const trimmedValueTitle = value.title.trim()
        const trimmedDescription = value.description.trim()

        if (
          trimmedValueTitle.length < LIMITS.valueTitleMin ||
          trimmedValueTitle.length > LIMITS.valueTitleMax
        ) {
          valueErrors.title = `Nama nilai harus ${LIMITS.valueTitleMin}–${LIMITS.valueTitleMax} karakter.`
        }

        if (
          trimmedDescription.length < LIMITS.valueDescriptionMin ||
          trimmedDescription.length > LIMITS.valueDescriptionMax
        ) {
          valueErrors.description = `Penjelasan harus ${LIMITS.valueDescriptionMin}–${LIMITS.valueDescriptionMax} karakter.`
        }

        return valueErrors
      })
    }

    return next
  }

  function firstInvalidId(next: FormErrors): string | null {
    if (next.title) return 'about-title'
    if (next.intro) return 'about-intro'
    if (next.story) return 'about-story'

    const index = next.values.findIndex((value) => value.title || value.description)
    if (index >= 0) {
      return next.values[index]?.title
        ? `about-value-${index}-title`
        : `about-value-${index}-description`
    }

    return null
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitting) return

    const nextErrors = validate()
    setErrors(nextErrors)
    setFormError(null)

    const invalidId = firstInvalidId(nextErrors)
    if (invalidId) {
      document.getElementById(invalidId)?.focus()
      return
    }

    setSubmitting(true)

    try {
      const saved = await repositories.content.updateAbout({
        title: title.trim(),
        intro: intro.trim(),
        story: fromStoryText(story),
        values: values.map((value) => ({
          title: value.title.trim(),
          description: value.description.trim(),
        })),
      })
      onSaved(saved)
      toast({
        title: 'Konten tentang disimpan',
        description: 'Perubahan sudah tampil di halaman publik /tentang.',
        tone: 'success',
      })
    } catch (cause) {
      setFormError(
        cause instanceof Error ? cause.message : 'Konten tentang gagal disimpan. Coba lagi.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  function updateValue(index: number, field: keyof ValueDraft, value: string) {
    setValues((items) =>
      items.map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: value } : item)),
    )
    setErrors((previous) => ({
      ...previous,
      values: previous.values.map((valueError, valueIndex) =>
        valueIndex === index ? { ...valueError, [field]: undefined } : valueError,
      ),
    }))
  }

  function addValue() {
    setValues((items) => [...items, { title: '', description: '' }])
  }

  function removeValue(index: number) {
    setValues((items) => items.filter((_, itemIndex) => itemIndex !== index))
    setErrors((previous) => ({
      ...previous,
      values: previous.values.filter((_, valueIndex) => valueIndex !== index),
    }))
  }

  return (
    <Card padding="lg">
      <form
        className="flex flex-col gap-5"
        noValidate
        aria-label="Form konten tentang"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-col gap-1">
          <h2 className="text-h2 text-brown">Konten halaman tentang</h2>
          <p className="text-small text-muted">
            Perubahan yang disimpan langsung tampil di halaman publik /tentang.
          </p>
        </div>

        {formError ? (
          <Alert tone="danger" title="Konten gagal disimpan">
            {formError}
          </Alert>
        ) : null}

        <FormField
          id="about-title"
          label="Judul halaman"
          required
          error={errors.title}
          hint={`${LIMITS.titleMin}–${LIMITS.titleMax} karakter.`}
        >
          <Input
            value={title}
            maxLength={LIMITS.titleMax}
            disabled={submitting}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              setTitle(event.target.value)
              setErrors((previous) => ({ ...previous, title: undefined }))
            }}
          />
        </FormField>

        <FormField
          id="about-intro"
          label="Ringkasan"
          required
          error={errors.intro}
          hint={`${LIMITS.introMin}–${LIMITS.introMax} karakter.`}
        >
          <Textarea
            value={intro}
            maxLength={LIMITS.introMax}
            rows={2}
            disabled={submitting}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
              setIntro(event.target.value)
              setErrors((previous) => ({ ...previous, intro: undefined }))
            }}
          />
        </FormField>

        <FormField
          id="about-story"
          label="Cerita"
          required
          error={errors.story}
          hint="Pisahkan setiap paragraf dengan satu baris kosong."
        >
          <Textarea
            value={story}
            rows={6}
            disabled={submitting}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
              setStory(event.target.value)
              setErrors((previous) => ({ ...previous, story: undefined }))
            }}
          />
        </FormField>

        <div role="group" aria-labelledby="about-values-label" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 id="about-values-label" className="text-small font-bold text-brown">
              Nilai yang dipegang
            </h3>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={submitting || values.length >= LIMITS.maxValues}
              leadingIcon={<Plus aria-hidden="true" className="h-4 w-4" />}
              onClick={addValue}
            >
              Tambah nilai
            </Button>
          </div>

          {values.length === 0 ? (
            <p className="text-small text-danger">Tambahkan minimal satu nilai.</p>
          ) : null}

          <div className="flex flex-col gap-4">
            {values.map((value, index) => (
              <div
                key={`value-${index}`}
                className="flex flex-col gap-3 rounded-md border border-border bg-surface/40 p-3 sm:p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-small font-bold text-brown">Nilai {index + 1}</p>
                  <IconButton
                    label={`Hapus nilai ${index + 1}`}
                    icon={<Trash2 aria-hidden="true" className="h-4 w-4" />}
                    variant="ghost"
                    size="sm"
                    disabled={submitting || values.length <= 1}
                    onClick={() => removeValue(index)}
                  />
                </div>

                <FormField
                  id={`about-value-${index}-title`}
                  label="Nama nilai"
                  required
                  error={errors.values[index]?.title}
                  hint={`${LIMITS.valueTitleMin}–${LIMITS.valueTitleMax} karakter.`}
                >
                  <Input
                    value={value.title}
                    maxLength={LIMITS.valueTitleMax}
                    disabled={submitting}
                    onChange={(event) => updateValue(index, 'title', event.target.value)}
                  />
                </FormField>

                <FormField
                  id={`about-value-${index}-description`}
                  label="Penjelasan"
                  required
                  error={errors.values[index]?.description}
                  hint={`${LIMITS.valueDescriptionMin}–${LIMITS.valueDescriptionMax} karakter.`}
                >
                  <Textarea
                    value={value.description}
                    maxLength={LIMITS.valueDescriptionMax}
                    rows={2}
                    disabled={submitting}
                    onChange={(event) => updateValue(index, 'description', event.target.value)}
                  />
                </FormField>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Button type="submit" loading={submitting}>
            Simpan konten tentang
          </Button>
        </div>
      </form>
    </Card>
  )
}
