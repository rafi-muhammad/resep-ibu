import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Alert,
  Button,
  FormField,
  Input,
  Select,
  Spinner,
  Textarea,
  useToast,
} from '@/components/ui'
import { useAuth } from '@/features/auth'
import { ApiError, repositories } from '@/lib/api'
import type { Category } from '@/lib/api/types'

import { ImagePreview } from './image-preview'
import { IngredientRepeater, StepRepeater } from './repeaters'
import {
  DIFFICULTY_OPTIONS,
  RECIPE_FIELD_ORDER,
  RECIPE_LIMITS,
  createIngredientRow,
  createStepRow,
  focusIdForField,
  validateRecipe,
  type RecipeFormErrors,
  type RecipeFormField,
  type RecipeFormValues,
} from './share-recipe-validation'

const FALLBACK_IMAGE = '/media/recipes/placeholder.svg'
/** Batas aman agar data URL tidak menghabiskan kuota localStorage demo. */
const MAX_PERSISTED_IMAGE_LENGTH = 1_500_000

let rowCounter = 0

function nextRowId(prefix: string) {
  rowCounter += 1
  return `${prefix}-${rowCounter}`
}

function initialValues(): RecipeFormValues {
  return {
    title: '',
    excerpt: '',
    story: '',
    categoryId: '',
    prepMinutes: '15',
    cookMinutes: '30',
    servings: '4',
    difficulty: 'mudah',
    ingredients: [
      createIngredientRow(nextRowId('bahan')),
      createIngredientRow(nextRowId('bahan')),
      createIngredientRow(nextRowId('bahan')),
    ],
    steps: [createStepRow(nextRowId('langkah')), createStepRow(nextRowId('langkah'))],
  }
}

export function ShareRecipePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()

  const [values, setValues] = useState<RecipeFormValues>(initialValues)
  const [errors, setErrors] = useState<RecipeFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [categoriesError, setCategoriesError] = useState<string | null>(null)
  const [categoryAttempt, setCategoryAttempt] = useState(0)
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null)
  const pendingFocus = useRef<string | null>(null)

  useEffect(() => {
    let active = true
    // oxlint-disable-next-line react/set-state-in-effect
    setCategoriesLoading(true)
    setCategoriesError(null)

    repositories.categories
      .list()
      .then((items) => {
        if (!active) return
        setCategories(items.filter((category) => category.status === 'active'))
      })
      .catch(() => {
        if (!active) return
        setCategoriesError('Kategori gagal dimuat. Coba lagi.')
      })
      .finally(() => {
        if (active) setCategoriesLoading(false)
      })

    return () => {
      active = false
    }
  }, [categoryAttempt])

  useEffect(() => {
    if (submitting || !pendingFocus.current) return
    const id = pendingFocus.current
    pendingFocus.current = null
    document.getElementById(id)?.focus()
  }, [errors, submitting])

  function update(field: RecipeFormField, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }))
    setFormError(null)
    setErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
  }

  function updateList<K extends 'ingredients' | 'steps'>(field: K, value: RecipeFormValues[K]) {
    setValues((previous) => ({ ...previous, [field]: value }))
    setFormError(null)
    setErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
  }

  function handleTextChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    update(event.target.name as RecipeFormField, event.target.value)
  }

  function focusFirstError(nextErrors: RecipeFormErrors) {
    const firstInvalid = RECIPE_FIELD_ORDER.find((field) => nextErrors[field])
    if (!firstInvalid) return
    const focusId = focusIdForField(firstInvalid, values)
    if (focusId) pendingFocus.current = focusId
  }

  function handleImageFile(file: File | null) {
    if (!file) {
      setImageDataUrl(null)
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setImageDataUrl(typeof reader.result === 'string' ? reader.result : null)
    }
    reader.readAsDataURL(file)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitting || !user) return

    const nextErrors = validateRecipe(values)
    setErrors(nextErrors)
    setFormError(null)

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors)
      return
    }

    setSubmitting(true)

    try {
      const image =
        imageDataUrl && imageDataUrl.length <= MAX_PERSISTED_IMAGE_LENGTH
          ? imageDataUrl
          : FALLBACK_IMAGE

      await repositories.recipes.create(
        {
          title: values.title.trim(),
          excerpt: values.excerpt.trim(),
          story: values.story.trim(),
          categoryId: values.categoryId,
          image,
          prepMinutes: Number(values.prepMinutes),
          cookMinutes: Number(values.cookMinutes),
          servings: Number(values.servings),
          difficulty: values.difficulty,
          ingredients: [
            {
              items: values.ingredients.map((row) => row.value.trim()).filter(Boolean),
            },
          ],
          steps: values.steps.map((row) => row.value.trim()).filter(Boolean),
          status: 'active',
        },
        user.id,
      )

      toast({
        title: 'Resep dibagikan',
        description: 'Resep baru tersimpan dan tampil di daftar resep publik.',
        tone: 'success',
      })
      navigate('/profil/resep', { replace: true })
    } catch (cause) {
      if (cause instanceof ApiError && cause.fields) {
        const fieldErrors: RecipeFormErrors = {}
        for (const field of RECIPE_FIELD_ORDER) {
          const message = cause.fields[field]
          if (message) fieldErrors[field] = message
        }
        setErrors(fieldErrors)
        focusFirstError(fieldErrors)
      } else {
        setFormError(cause instanceof Error ? cause.message : 'Resep gagal disimpan. Coba lagi.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const categoryOptions = categories.map((category) => ({
    value: category.id,
    label: category.name,
  }))

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <p className="eyebrow-chip">Kontribusi</p>
        <h1 className="text-h1 text-brown">Bagikan resep</h1>
        <p className="measure text-lg text-muted">
          Tulis resep rumahan kamu dengan bahan dan langkah yang jelas. Data hanya tersimpan di
          browser ini.
        </p>
      </section>

      <form className="flex flex-col gap-6" noValidate onSubmit={handleSubmit}>
        {formError ? (
          <Alert tone="danger" title="Resep gagal disimpan">
            {formError}
          </Alert>
        ) : null}

        <section
          className="flex flex-col gap-4 rounded-lg border border-border bg-white p-5 shadow-sm sm:p-6"
          aria-labelledby="share-basic-title"
        >
          <h2 id="share-basic-title" className="text-h3 text-brown">
            Informasi dasar
          </h2>

          <FormField id="share-title" label="Judul resep" required error={errors.title}>
            <Input
              name="title"
              value={values.title}
              onChange={handleTextChange}
              maxLength={RECIPE_LIMITS.titleMax}
              placeholder="Contoh: Soto ayam kampung"
              disabled={submitting}
            />
          </FormField>

          <FormField
            id="share-excerpt"
            label="Ringkasan"
            required
            error={errors.excerpt}
            hint="Muncul pada kartu resep di daftar publik."
          >
            <Textarea
              name="excerpt"
              value={values.excerpt}
              onChange={handleTextChange}
              maxLength={RECIPE_LIMITS.excerptMax}
              rows={2}
              disabled={submitting}
            />
          </FormField>

          <FormField id="share-categoryId" label="Kategori" required error={errors.categoryId}>
            <Select
              name="categoryId"
              value={values.categoryId}
              onChange={handleTextChange}
              disabled={submitting || categoriesLoading || Boolean(categoriesError)}
              options={categoryOptions}
              placeholder={categoriesLoading ? 'Memuat kategori…' : 'Pilih kategori'}
            />
          </FormField>

          {categoriesError ? (
            <Alert tone="danger" title="Kategori gagal dimuat">
              <div className="flex flex-col gap-2">
                <p>{categoriesError}</p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="self-start"
                  disabled={categoriesLoading}
                  onClick={() => setCategoryAttempt((attempt) => attempt + 1)}
                >
                  Coba lagi
                </Button>
              </div>
            </Alert>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField
              id="share-prepMinutes"
              label="Persiapan (menit)"
              required
              error={errors.prepMinutes}
            >
              <Input
                name="prepMinutes"
                type="number"
                inputMode="numeric"
                min={0}
                max={1440}
                value={values.prepMinutes}
                onChange={handleTextChange}
                disabled={submitting}
              />
            </FormField>

            <FormField
              id="share-cookMinutes"
              label="Memasak (menit)"
              required
              error={errors.cookMinutes}
            >
              <Input
                name="cookMinutes"
                type="number"
                inputMode="numeric"
                min={0}
                max={1440}
                value={values.cookMinutes}
                onChange={handleTextChange}
                disabled={submitting}
              />
            </FormField>

            <FormField id="share-servings" label="Porsi" required error={errors.servings}>
              <Input
                name="servings"
                type="number"
                inputMode="numeric"
                min={1}
                max={50}
                value={values.servings}
                onChange={handleTextChange}
                disabled={submitting}
              />
            </FormField>
          </div>

          <FormField
            id="share-difficulty"
            label="Tingkat kesulitan"
            required
            error={errors.difficulty}
          >
            <Select
              name="difficulty"
              value={values.difficulty}
              onChange={handleTextChange}
              disabled={submitting}
              options={[...DIFFICULTY_OPTIONS]}
            />
          </FormField>
        </section>

        <section
          className="flex flex-col gap-4 rounded-lg border border-border bg-white p-5 shadow-sm sm:p-6"
          aria-labelledby="share-detail-title"
        >
          <h2 id="share-detail-title" className="text-h3 text-brown">
            Detail resep
          </h2>

          <FormField
            id="share-story"
            label="Cerita resep"
            required
            error={errors.story}
            hint="Ceritakan asal atau tips resep ini."
          >
            <Textarea
              name="story"
              value={values.story}
              onChange={handleTextChange}
              maxLength={RECIPE_LIMITS.storyMax}
              rows={4}
              disabled={submitting}
            />
          </FormField>

          <div className="flex flex-col gap-2">
            <h3 className="text-small font-bold text-brown">Bahan</h3>
            <p className="text-small text-muted">
              Minimal {RECIPE_LIMITS.minIngredients} bahan. Kosongkan baris yang tidak dipakai.
            </p>
            <IngredientRepeater
              rows={values.ingredients}
              disabled={submitting}
              onChange={(id, value) =>
                updateList(
                  'ingredients',
                  values.ingredients.map((row) => (row.id === id ? { ...row, value } : row)),
                )
              }
              onAdd={() =>
                updateList('ingredients', [
                  ...values.ingredients,
                  createIngredientRow(nextRowId('bahan')),
                ])
              }
              onRemove={(id) =>
                updateList(
                  'ingredients',
                  values.ingredients.filter((row) => row.id !== id),
                )
              }
            />
            {errors.ingredients ? (
              <p role="alert" className="text-small font-bold text-danger">
                {errors.ingredients}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-small font-bold text-brown">Langkah</h3>
            <p className="text-small text-muted">
              Minimal {RECIPE_LIMITS.minSteps} langkah. Tulis satu langkah per kolom.
            </p>
            <StepRepeater
              rows={values.steps}
              disabled={submitting}
              onChange={(id, value) =>
                updateList(
                  'steps',
                  values.steps.map((row) => (row.id === id ? { ...row, value } : row)),
                )
              }
              onAdd={() =>
                updateList('steps', [...values.steps, createStepRow(nextRowId('langkah'))])
              }
              onRemove={(id) =>
                updateList(
                  'steps',
                  values.steps.filter((row) => row.id !== id),
                )
              }
            />
            {errors.steps ? (
              <p role="alert" className="text-small font-bold text-danger">
                {errors.steps}
              </p>
            ) : null}
          </div>
        </section>

        <section
          className="flex flex-col gap-4 rounded-lg border border-border bg-white p-5 shadow-sm sm:p-6"
          aria-labelledby="share-photo-title"
        >
          <h2 id="share-photo-title" className="text-h3 text-brown">
            Foto resep
          </h2>
          <p className="text-small text-muted">Opsional. Pratinjau tampil sebelum disimpan.</p>
          <ImagePreview
            previewUrl={imageDataUrl}
            disabled={submitting}
            onFile={handleImageFile}
            onClear={() => setImageDataUrl(null)}
          />
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" loading={submitting} disabled={submitting || categoriesLoading}>
            Bagikan resep
          </Button>
          {categoriesLoading ? (
            <span className="inline-flex items-center gap-2 text-small text-muted">
              <Spinner className="h-4 w-4" />
              Memuat kategori
            </span>
          ) : null}
        </div>
      </form>
    </div>
  )
}
