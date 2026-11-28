export interface IngredientRow {
  id: string
  value: string
}

export interface StepRow {
  id: string
  value: string
}

export interface RecipeFormValues {
  title: string
  excerpt: string
  story: string
  categoryId: string
  prepMinutes: string
  cookMinutes: string
  servings: string
  difficulty: 'mudah' | 'sedang' | 'sulit'
  ingredients: IngredientRow[]
  steps: StepRow[]
}

export type RecipeFormField =
  | 'title'
  | 'excerpt'
  | 'story'
  | 'categoryId'
  | 'prepMinutes'
  | 'cookMinutes'
  | 'servings'
  | 'difficulty'
  | 'ingredients'
  | 'steps'

export type RecipeFormErrors = Partial<Record<RecipeFormField, string>>

export const RECIPE_LIMITS = {
  titleMin: 3,
  titleMax: 100,
  excerptMin: 10,
  excerptMax: 200,
  storyMin: 20,
  storyMax: 1000,
  minIngredients: 3,
  minSteps: 2,
  maxItemLength: 200,
  maxStepLength: 500,
} as const

export const RECIPE_FIELD_ORDER: RecipeFormField[] = [
  'title',
  'excerpt',
  'story',
  'categoryId',
  'prepMinutes',
  'cookMinutes',
  'servings',
  'difficulty',
  'ingredients',
  'steps',
]

export const DIFFICULTY_OPTIONS = [
  { value: 'mudah', label: 'Mudah' },
  { value: 'sedang', label: 'Sedang' },
  { value: 'sulit', label: 'Sulit' },
] as const

export function createIngredientRow(id: string, value = ''): IngredientRow {
  return { id, value }
}

export function createStepRow(id: string, value = ''): StepRow {
  return { id, value }
}

function parseWhole(value: string) {
  if (!/^\d+$/.test(value.trim())) return null
  return Number(value.trim())
}

export function validateRecipe(values: RecipeFormValues): RecipeFormErrors {
  const errors: RecipeFormErrors = {}
  const title = values.title.trim()
  const excerpt = values.excerpt.trim()
  const story = values.story.trim()

  if (title.length < RECIPE_LIMITS.titleMin || title.length > RECIPE_LIMITS.titleMax) {
    errors.title = `Judul harus ${RECIPE_LIMITS.titleMin}–${RECIPE_LIMITS.titleMax} karakter.`
  }

  if (excerpt.length < RECIPE_LIMITS.excerptMin || excerpt.length > RECIPE_LIMITS.excerptMax) {
    errors.excerpt = `Ringkasan harus ${RECIPE_LIMITS.excerptMin}–${RECIPE_LIMITS.excerptMax} karakter.`
  }

  if (story.length < RECIPE_LIMITS.storyMin || story.length > RECIPE_LIMITS.storyMax) {
    errors.story = `Cerita harus ${RECIPE_LIMITS.storyMin}–${RECIPE_LIMITS.storyMax} karakter.`
  }

  if (!values.categoryId) {
    errors.categoryId = 'Pilih kategori resep.'
  }

  const prepMinutes = parseWhole(values.prepMinutes)
  if (prepMinutes === null || prepMinutes > 1440) {
    errors.prepMinutes = 'Waktu persiapan harus 0–1440 menit.'
  }

  const cookMinutes = parseWhole(values.cookMinutes)
  if (cookMinutes === null || cookMinutes > 1440) {
    errors.cookMinutes = 'Waktu memasak harus 0–1440 menit.'
  }

  if (prepMinutes !== null && cookMinutes !== null && prepMinutes + cookMinutes === 0) {
    errors.prepMinutes = 'Total waktu memasak harus lebih dari 0 menit.'
  }

  const servings = parseWhole(values.servings)
  if (servings === null || servings < 1 || servings > 50) {
    errors.servings = 'Porsi harus 1–50.'
  }

  if (!DIFFICULTY_OPTIONS.some((option) => option.value === values.difficulty)) {
    errors.difficulty = 'Pilih tingkat kesulitan.'
  }

  const ingredients = values.ingredients.map((row) => row.value.trim()).filter(Boolean)
  if (ingredients.length < RECIPE_LIMITS.minIngredients) {
    errors.ingredients = `Isi minimal ${RECIPE_LIMITS.minIngredients} bahan.`
  } else if (ingredients.some((item) => item.length > RECIPE_LIMITS.maxItemLength)) {
    errors.ingredients = `Setiap bahan maksimal ${RECIPE_LIMITS.maxItemLength} karakter.`
  }

  const steps = values.steps.map((row) => row.value.trim()).filter(Boolean)
  if (steps.length < RECIPE_LIMITS.minSteps) {
    errors.steps = `Isi minimal ${RECIPE_LIMITS.minSteps} langkah.`
  } else if (steps.some((step) => step.length > RECIPE_LIMITS.maxStepLength)) {
    errors.steps = `Setiap langkah maksimal ${RECIPE_LIMITS.maxStepLength} karakter.`
  }

  return errors
}

/** ID kontrol yang harus difokuskan untuk field error pertama. */
export function focusIdForField(
  field: RecipeFormField,
  values: RecipeFormValues,
): string | undefined {
  if (field === 'ingredients') {
    const index = values.ingredients.findIndex((row) => !row.value.trim())
    return `share-ingredient-${index === -1 ? 0 : index}`
  }

  if (field === 'steps') {
    const index = values.steps.findIndex((row) => !row.value.trim())
    return `share-step-${index === -1 ? 0 : index}`
  }

  return `share-${field}`
}
