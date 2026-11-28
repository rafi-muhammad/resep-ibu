import { describe, expect, it } from 'vitest'

import {
  createIngredientRow,
  createStepRow,
  validateRecipe,
  type RecipeFormValues,
} from '../share-recipe-validation'

function values(overrides: Partial<RecipeFormValues> = {}): RecipeFormValues {
  return {
    title: 'Soto Ayam Kampung',
    excerpt: 'Soto hangat dengan kuah kuning dan ayam kampung.',
    story: 'Resep turun-temurun yang biasa dimasak saat akhir pekan.',
    categoryId: 'category-makanan-berkuah',
    prepMinutes: '15',
    cookMinutes: '30',
    servings: '4',
    difficulty: 'mudah',
    ingredients: [
      createIngredientRow('a', '500 gram ayam kampung'),
      createIngredientRow('b', '2 batang serai'),
      createIngredientRow('c', '1 liter air'),
    ],
    steps: [
      createStepRow('s1', 'Rebus ayam sampai empuk.'),
      createStepRow('s2', 'Tambahkan bumbu dan masak hingga matang.'),
    ],
    ...overrides,
  }
}

describe('validasi form resep', () => {
  it('menerima isian lengkap yang valid', () => {
    expect(validateRecipe(values())).toEqual({})
  })

  it('mewajibkan judul 3–100 karakter', () => {
    expect(validateRecipe(values({ title: 'So' })).title).toMatch(/3–100/)
    expect(validateRecipe(values({ title: 'x'.repeat(101) })).title).toMatch(/3–100/)
  })

  it('mewajibkan ringkasan dan cerita sesuai batas', () => {
    expect(validateRecipe(values({ excerpt: 'pendek' })).excerpt).toMatch(/10–200/)
    expect(validateRecipe(values({ story: 'pendek' })).story).toMatch(/20–1000/)
  })

  it('mewajibkan kategori', () => {
    expect(validateRecipe(values({ categoryId: '' })).categoryId).toMatch(/Pilih kategori/)
  })

  it('menolak waktu, porsi, dan kesulitan yang tidak valid', () => {
    const errors = validateRecipe(
      values({
        prepMinutes: 'abc',
        cookMinutes: '-1',
        servings: '0',
        difficulty: 'sulit' as RecipeFormValues['difficulty'],
      }),
    )
    expect(errors.prepMinutes).toMatch(/0–1440/)
    expect(errors.cookMinutes).toMatch(/0–1440/)
    expect(errors.servings).toMatch(/1–50/)
  })

  it('mewajibkan total waktu lebih dari nol', () => {
    expect(validateRecipe(values({ prepMinutes: '0', cookMinutes: '0' })).prepMinutes).toMatch(
      /lebih dari 0/,
    )
  })

  it('mewajibkan minimal 3 bahan terisi dan 2 langkah terisi', () => {
    const errors = validateRecipe(
      values({
        ingredients: [
          createIngredientRow('a', 'ayam'),
          createIngredientRow('b', '  '),
          createIngredientRow('c', ''),
        ],
        steps: [createStepRow('s1', 'Rebus.'), createStepRow('s2', '')],
      }),
    )
    expect(errors.ingredients).toMatch(/minimal 3 bahan/)
    expect(errors.steps).toMatch(/minimal 2 langkah/)
  })

  it('mengabaikan baris kosong tambahan saat menghitung bahan dan langkah', () => {
    const errors = validateRecipe(
      values({
        ingredients: [...values().ingredients, createIngredientRow('d', '')],
        steps: [...values().steps, createStepRow('s3', '  ')],
      }),
    )
    expect(errors.ingredients).toBeUndefined()
    expect(errors.steps).toBeUndefined()
  })
})
