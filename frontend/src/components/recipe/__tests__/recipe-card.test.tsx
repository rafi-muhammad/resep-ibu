import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AppProviders } from '@/app/providers'
import { seedCategories } from '@/mocks/categories'
import { seedRecipes } from '@/mocks/recipes'
import { repositories } from '@/lib/api'
import { STORAGE_NAMESPACE } from '@/lib/api/mock/store'

import { RecipeCard } from '../recipe-card'

const foundRecipe = seedRecipes.find((item) => item.slug === 'soto-ayam-kampung')

if (!foundRecipe) throw new Error('Fixture resep soto-ayam-kampung tidak ditemukan.')

const recipe: (typeof seedRecipes)[number] = foundRecipe
const category = seedCategories.find((item) => item.id === recipe.categoryId)

function renderCard() {
  return render(
    <AppProviders>
      <MemoryRouter>
        <RecipeCard recipe={recipe} category={category} />
      </MemoryRouter>
    </AppProviders>,
  )
}

function seedSession(userId: string) {
  window.localStorage.setItem(
    `${STORAGE_NAMESPACE}session`,
    JSON.stringify({ userId, startedAt: new Date().toISOString() }),
  )
}

beforeEach(() => {
  vi.stubEnv('VITE_MOCK_LATENCY', '0')
  window.localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('kartu resep', () => {
  it('menampilkan kategori, rating demo, kesulitan, dan tautan detail', () => {
    renderCard()

    expect(screen.getByText(category?.name ?? 'Resep')).toBeVisible()
    expect(screen.getByRole('img', { name: /Rating .* dari 5/ })).toBeVisible()
    expect(screen.getByRole('link', { name: /Lihat resep/ })).toHaveAttribute(
      'href',
      `/resep/${recipe.slug}`,
    )
  })

  it('mengarahkan tamu ke login saat menekan simpan', async () => {
    const user = userEvent.setup()
    renderCard()

    await user.click(
      screen.getByRole('button', { name: new RegExp(`Simpan resep ${recipe.title}`) }),
    )

    expect(await screen.findByText('Masuk untuk menyimpan resep')).toBeVisible()
  })

  it('menyimpan resep untuk pengguna yang sudah masuk', async () => {
    const user = userEvent.setup()
    seedSession('user-pembaca-1')
    renderCard()

    const button = screen.getByRole('button', { name: new RegExp(`Simpan resep ${recipe.title}`) })
    await waitFor(() => expect(button).not.toBeDisabled())
    await user.click(button)

    expect(await screen.findByText('Resep disimpan.')).toBeVisible()
    expect(button).toHaveAttribute('aria-pressed', 'true')

    const saved = await repositories.recipes.listSaved('user-pembaca-1')
    expect(saved.map((item) => item.id)).toContain(recipe.id)
  })
})
