import { seedComments } from '@/mocks/comments'
import { seedRecipes } from '@/mocks/recipes'
import { seedUsers } from '@/mocks/users'

import { ApiError } from '../errors'
import type { CommentQuery, CommentRepository } from '../repositories'
import type { CommentStatus, RecipeComment } from '../types'
import { simulateLatency } from './latency'
import type { DemoStore } from './store'
import { createId, nowIso } from './utils'

function validateBody(body: string): string {
  const trimmed = body.trim()

  if (trimmed.length < 3) {
    throw new ApiError('VALIDATION', 'Komentar minimal 3 karakter.', {
      body: 'Komentar minimal 3 karakter.',
    })
  }

  if (trimmed.length > 1000) {
    throw new ApiError('VALIDATION', 'Komentar maksimal 1.000 karakter.', {
      body: 'Komentar maksimal 1.000 karakter.',
    })
  }

  return trimmed
}

export function createCommentRepository(store: DemoStore): CommentRepository {
  function readComments() {
    return store.read('comments', seedComments)
  }

  function writeComments(comments: RecipeComment[]) {
    store.write('comments', comments)
  }

  function currentUserId(): string | null {
    return store.read('session', null)?.userId ?? null
  }

  function currentUser() {
    const userId = currentUserId()
    if (!userId) return null
    return store.read('users', seedUsers).find((user) => user.id === userId) ?? null
  }

  function requireUser() {
    const user = currentUser()
    if (!user) {
      throw new ApiError('UNAUTHORIZED', 'Masuk untuk ikut berkomentar.')
    }
    return user
  }

  function recipeIdBySlug(slug: string): string {
    const recipe = store.read('recipes', seedRecipes).find((item) => item.slug === slug)
    if (!recipe || recipe.status !== 'active') {
      throw new ApiError('NOT_FOUND', 'Resep tidak ditemukan.')
    }
    return recipe.id
  }

  function paginate<T>(items: T[], page: number, perPage: number) {
    const safePerPage = Math.max(1, perPage)
    const total = items.length
    const totalPages = Math.ceil(total / safePerPage)
    const safePage = Math.min(Math.max(1, page), Math.max(1, totalPages))
    const start = (safePage - 1) * safePerPage

    return {
      items: items.slice(start, start + safePerPage),
      page: safePage,
      perPage: safePerPage,
      total,
      totalPages,
    }
  }

  return {
    async list(recipeSlug, page = 1, perPage = 5) {
      await simulateLatency()

      const recipeId = recipeIdBySlug(recipeSlug)
      const items = readComments()
        .filter((comment) => comment.recipeId === recipeId && comment.status === 'visible')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))

      return paginate(items, page, perPage)
    },

    async create(recipeSlug, body) {
      await simulateLatency()

      const user = requireUser()
      const recipeId = recipeIdBySlug(recipeSlug)
      const trimmed = validateBody(body)
      const timestamp = nowIso()

      const comment: RecipeComment = {
        id: createId('comment'),
        recipeId,
        authorId: user.id,
        author: { id: user.id, name: user.name, avatar: user.avatar },
        body: trimmed,
        status: 'visible',
        createdAt: timestamp,
        updatedAt: timestamp,
      }

      writeComments([comment, ...readComments()])
      return comment
    },

    async update(id, body) {
      await simulateLatency()

      const user = requireUser()
      const comments = readComments()
      const comment = comments.find((item) => item.id === id)

      if (!comment) throw new ApiError('NOT_FOUND', 'Komentar tidak ditemukan.')
      if (comment.authorId !== user.id) {
        throw new ApiError('FORBIDDEN', 'Kamu hanya dapat mengubah komentar milikmu sendiri.')
      }

      const updated: RecipeComment = {
        ...comment,
        body: validateBody(body),
        updatedAt: nowIso(),
      }

      writeComments(comments.map((item) => (item.id === id ? updated : item)))
      return updated
    },

    async remove(id) {
      await simulateLatency()

      const user = requireUser()
      const comments = readComments()
      const comment = comments.find((item) => item.id === id)

      if (!comment) throw new ApiError('NOT_FOUND', 'Komentar tidak ditemukan.')
      if (comment.authorId !== user.id && user.role !== 'admin') {
        throw new ApiError('FORBIDDEN', 'Kamu hanya dapat menghapus komentar milikmu sendiri.')
      }

      writeComments(comments.filter((item) => item.id !== id))
    },

    async listForAdmin(query: CommentQuery = {}) {
      await simulateLatency()

      const recipes = store.read('recipes', seedRecipes)
      const term = query.q?.trim().toLowerCase() ?? ''
      const status = query.status ?? 'all'

      const items = readComments()
        .map((comment) => {
          const recipe = recipes.find((item) => item.id === comment.recipeId)
          return {
            ...comment,
            recipe: recipe
              ? { id: recipe.id, slug: recipe.slug, title: recipe.title }
              : comment.recipe,
          }
        })
        .filter((comment) => status === 'all' || comment.status === status)
        .filter((comment) => {
          if (!term) return true
          return [comment.body, comment.author.name, comment.recipe?.title ?? '']
            .join(' ')
            .toLowerCase()
            .includes(term)
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))

      return paginate(items, query.page ?? 1, query.perPage ?? 25)
    },

    async setStatus(id, status: CommentStatus) {
      await simulateLatency()

      const comments = readComments()
      const comment = comments.find((item) => item.id === id)

      if (!comment) throw new ApiError('NOT_FOUND', 'Komentar tidak ditemukan.')

      const updated: RecipeComment = { ...comment, status, updatedAt: nowIso() }
      writeComments(comments.map((item) => (item.id === id ? updated : item)))
      return updated
    },
  }
}
