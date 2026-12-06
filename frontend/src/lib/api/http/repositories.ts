import { ApiError } from '../errors'
import type {
  AuthRepository,
  CategoryRepository,
  CommentQuery,
  CommentRepository,
  ContactRepository,
  ContentRepository,
  CreateCategoryInput,
  CreateContactMessageInput,
  CreateRecipeInput,
  DemoRepository,
  RecipeQuery,
  RecipeRepository,
  RegisterInput,
  Repositories,
  TeamMemberInput,
  UpdateCategoryInput,
  UpdateProfileInput,
  UserRepository,
  AdminRepository,
} from '../repositories'
import type {
  AboutContent,
  AdminSummary,
  Author,
  Category,
  CommentStatus,
  ContactMessage,
  Paginated,
  Recipe,
  RecipeComment,
  RecipeStatus,
  Status,
  TeamMember,
  User,
} from '../types'
import { request, requestEnvelope, type QueryValue } from './client'
import { appendDataUrlFile, isDataUrl } from './upload'

const ALL_PAGES_SIZE = 100

/**
 * Mengambil seluruh halaman dari endpoint list yang mengembalikan array.
 * Dipakai repository yang kontraknya `Promise<T[]>` (kategori, pengguna, pesan, tim).
 */
async function fetchAllPages<T>(
  path: string,
  query: Record<string, QueryValue> = {},
): Promise<T[]> {
  const items: T[] = []
  let page = 1
  let totalPages = 1

  do {
    const result = await requestEnvelope<T[]>(path, {
      query: { ...query, page, perPage: ALL_PAGES_SIZE },
    })

    items.push(...(result.data ?? []))
    totalPages = Number(result.meta.totalPages ?? 1) || 1
    page += 1
  } while (page <= totalPages)

  return items
}

/** Menormalkan rating agar UI selalu menerima angka, termasuk untuk resep tanpa penilaian. */
function mapRecipe(recipe: Recipe): Recipe {
  return {
    ...recipe,
    rating: Number(recipe.rating ?? 0),
    ratingCount: Number(recipe.ratingCount ?? 0),
  }
}

function mapAuthor(author: Author): Author {
  return {
    id: String(author.id),
    name: author.name,
    avatar: author.avatar,
  }
}

/** Menyeragamkan ID komentar dan penulis menjadi string agar aman di JavaScript. */
function mapComment(comment: RecipeComment): RecipeComment {
  return {
    ...comment,
    id: String(comment.id),
    recipeId: String(comment.recipeId),
    authorId: String(comment.authorId),
    author: comment.author ? mapAuthor(comment.author) : comment.author,
    recipe: comment.recipe ? { ...comment.recipe, id: String(comment.recipe.id) } : comment.recipe,
  }
}

function profileBody(input: UpdateProfileInput): {
  body: FormData | Record<string, unknown>
  multipart: boolean
} {
  const form = new FormData()
  let multipart = false

  if (input.name !== undefined) form.append('name', input.name)
  if (input.email !== undefined) form.append('email', input.email)
  if (input.bio !== undefined) form.append('bio', input.bio)

  if (input.avatar !== undefined) {
    if (appendDataUrlFile(form, 'avatar', input.avatar)) {
      multipart = true
    } else {
      form.append('avatar', input.avatar)
    }
  }

  if (multipart) return { body: form, multipart: true }

  const body: Record<string, unknown> = {}
  if (input.name !== undefined) body.name = input.name
  if (input.email !== undefined) body.email = input.email
  if (input.bio !== undefined) body.bio = input.bio
  if (input.avatar !== undefined) body.avatar = input.avatar

  return { body, multipart: false }
}

async function updateProfileRequest(input: UpdateProfileInput): Promise<User> {
  const { body, multipart } = profileBody(input)

  if (multipart) {
    ;(body as FormData).append('_method', 'PATCH')
    return request<User>('/profile', { method: 'POST', body, csrf: true })
  }

  return request<User>('/profile', { method: 'PATCH', body, csrf: true })
}

function createAuthRepository(): AuthRepository {
  return {
    async login(email, password) {
      return request<User>('/auth/login', {
        method: 'POST',
        body: { email, password },
        csrf: true,
      })
    },

    async register(input: RegisterInput) {
      return request<User>('/auth/register', { method: 'POST', body: input, csrf: true })
    },

    async logout() {
      await request<null>('/auth/logout', { method: 'POST', csrf: true })
    },

    async getSession() {
      try {
        return await request<User>('/auth/me')
      } catch (cause) {
        // Hanya 401 yang berarti belum masuk. 500/network tidak boleh
        // menghapus sesi secara diam-diam.
        if (cause instanceof ApiError && cause.code === 'UNAUTHORIZED') return null
        throw cause
      }
    },

    updateProfile: updateProfileRequest,

    async changePassword(currentPassword, newPassword) {
      await request<null>('/profile/password', {
        method: 'PATCH',
        body: { currentPassword, newPassword },
        csrf: true,
      })
    },
  }
}

function createRecipeRepository(): RecipeRepository {
  return {
    async list(query: RecipeQuery = {}) {
      const scope = query.scope ?? 'public'
      const path = scope === 'admin' ? '/admin/recipes' : '/recipes'
      const result = await requestEnvelope<Recipe[]>(path, {
        query: {
          q: query.q,
          category: query.category,
          sort: query.sort,
          page: query.page,
          perPage: query.perPage,
          status: scope === 'admin' ? query.status : undefined,
        },
      })

      return {
        items: (result.data ?? []).map(mapRecipe),
        page: Number(result.meta.page ?? query.page ?? 1),
        perPage: Number(result.meta.perPage ?? query.perPage ?? 12),
        total: Number(result.meta.total ?? 0),
        totalPages: Number(result.meta.totalPages ?? 0),
      } satisfies Paginated<Recipe>
    },

    async getBySlug(slug) {
      try {
        return mapRecipe(await request<Recipe>(`/recipes/${encodeURIComponent(slug)}`))
      } catch (cause) {
        if (cause instanceof ApiError && cause.code === 'NOT_FOUND') return null
        throw cause
      }
    },

    async listByAuthor() {
      const recipes = await fetchAllPages<Recipe>('/me/recipes')
      return recipes.map(mapRecipe)
    },

    async create(input: CreateRecipeInput) {
      const form = new FormData()

      form.append('title', input.title)
      form.append('excerpt', input.excerpt)
      form.append('story', input.story)
      form.append('categoryId', input.categoryId)
      form.append('prepMinutes', String(input.prepMinutes))
      form.append('cookMinutes', String(input.cookMinutes))
      form.append('servings', String(input.servings))
      form.append('difficulty', input.difficulty)

      input.ingredients.forEach((group, groupIndex) => {
        if (group.title) form.append(`ingredients[${groupIndex}][title]`, group.title)
        group.items.forEach((item, itemIndex) => {
          form.append(`ingredients[${groupIndex}][items][${itemIndex}]`, item)
        })
      })

      input.steps.forEach((step, stepIndex) => {
        form.append(`steps[${stepIndex}]`, step)
      })

      const hasImage = appendDataUrlFile(form, 'image', input.image)

      if (hasImage) {
        return mapRecipe(
          await request<Recipe>('/recipes', { method: 'POST', body: form, csrf: true }),
        )
      }

      // Tanpa file, kirim JSON agar validasi tetap sama.
      const {
        title,
        excerpt,
        story,
        categoryId,
        prepMinutes,
        cookMinutes,
        servings,
        difficulty,
        ingredients,
        steps,
      } = input

      return mapRecipe(
        await request<Recipe>('/recipes', {
          method: 'POST',
          csrf: true,
          body: {
            title,
            excerpt,
            story,
            categoryId,
            prepMinutes,
            cookMinutes,
            servings,
            difficulty,
            ingredients,
            steps,
          },
        }),
      )
    },

    async updateStatus(id, status: RecipeStatus) {
      return mapRecipe(
        await request<Recipe>(`/admin/recipes/${id}/status`, {
          method: 'PATCH',
          body: { status },
          csrf: true,
        }),
      )
    },

    async remove(id, options) {
      const path = options?.scope === 'admin' ? `/admin/recipes/${id}` : `/me/recipes/${id}`
      await request<null>(path, { method: 'DELETE', csrf: true })
    },

    async listSaved() {
      const recipes = await fetchAllPages<Recipe>('/me/saved')
      return recipes.map(mapRecipe)
    },

    async save(_userId: string, recipeId: string) {
      await request<null>(`/me/saved/${recipeId}`, { method: 'POST', csrf: true })
    },

    async unsave(_userId: string, recipeId: string) {
      await request<null>(`/me/saved/${recipeId}`, { method: 'DELETE', csrf: true })
    },

    async rate(slug: string, score: number) {
      return mapRecipe(
        await request<Recipe>(`/recipes/${encodeURIComponent(slug)}/ratings`, {
          method: 'POST',
          body: { score },
          csrf: true,
        }),
      )
    },

    async removeRating(slug: string) {
      return mapRecipe(
        await request<Recipe>(`/recipes/${encodeURIComponent(slug)}/ratings`, {
          method: 'DELETE',
          csrf: true,
        }),
      )
    },
  }
}

function createCommentRepository(): CommentRepository {
  return {
    async list(recipeSlug, page = 1, perPage = 5) {
      const result = await requestEnvelope<RecipeComment[]>(
        `/recipes/${encodeURIComponent(recipeSlug)}/comments`,
        { query: { page, perPage } },
      )

      return {
        items: (result.data ?? []).map(mapComment),
        page: Number(result.meta.page ?? page),
        perPage: Number(result.meta.perPage ?? perPage),
        total: Number(result.meta.total ?? 0),
        totalPages: Number(result.meta.totalPages ?? 0),
      } satisfies Paginated<RecipeComment>
    },

    async create(recipeSlug, body) {
      return mapComment(
        await request<RecipeComment>(`/recipes/${encodeURIComponent(recipeSlug)}/comments`, {
          method: 'POST',
          body: { body },
          csrf: true,
        }),
      )
    },

    async update(id, body) {
      return mapComment(
        await request<RecipeComment>(`/comments/${id}`, {
          method: 'PATCH',
          body: { body },
          csrf: true,
        }),
      )
    },

    async remove(id) {
      await request<null>(`/comments/${id}`, { method: 'DELETE', csrf: true })
    },

    async listForAdmin(query: CommentQuery = {}) {
      const result = await requestEnvelope<RecipeComment[]>('/admin/comments', {
        query: {
          q: query.q,
          status: query.status,
          page: query.page,
          perPage: query.perPage ?? 25,
        },
      })

      return {
        items: (result.data ?? []).map(mapComment),
        page: Number(result.meta.page ?? query.page ?? 1),
        perPage: Number(result.meta.perPage ?? query.perPage ?? 25),
        total: Number(result.meta.total ?? 0),
        totalPages: Number(result.meta.totalPages ?? 0),
      } satisfies Paginated<RecipeComment>
    },

    async setStatus(id, status: CommentStatus) {
      return mapComment(
        await request<RecipeComment>(`/admin/comments/${id}`, {
          method: 'PATCH',
          body: { status },
          csrf: true,
        }),
      )
    },
  }
}

function createCategoryRepository(): CategoryRepository {
  return {
    async list(options) {
      const path = options?.scope === 'admin' ? '/admin/categories' : '/categories'
      return fetchAllPages<Category>(path)
    },

    async getBySlug(slug) {
      try {
        return await request<Category>(`/categories/${encodeURIComponent(slug)}`)
      } catch (cause) {
        if (cause instanceof ApiError && cause.code === 'NOT_FOUND') return null
        throw cause
      }
    },

    async create(input: CreateCategoryInput) {
      return request<Category>('/admin/categories', {
        method: 'POST',
        body: input,
        csrf: true,
      })
    },

    async update(id, input: UpdateCategoryInput) {
      return request<Category>(`/admin/categories/${id}`, {
        method: 'PATCH',
        body: input,
        csrf: true,
      })
    },

    async remove(id) {
      await request<null>(`/admin/categories/${id}`, { method: 'DELETE', csrf: true })
    },
  }
}

function createUserRepository(): UserRepository {
  return {
    async list() {
      return fetchAllPages<User>('/admin/users')
    },

    async getById(id) {
      try {
        return mapAuthor(await request<Author>(`/authors/${id}`))
      } catch (cause) {
        if (cause instanceof ApiError && cause.code === 'NOT_FOUND') return null
        throw cause
      }
    },

    async updateProfile(_id, input) {
      return updateProfileRequest(input)
    },

    async updateStatus(id, status: Status) {
      return request<User>(`/admin/users/${id}/status`, {
        method: 'PATCH',
        body: { status },
        csrf: true,
      })
    },
  }
}

function createContactRepository(): ContactRepository {
  return {
    async create(input: CreateContactMessageInput) {
      return request<ContactMessage>('/contact', {
        method: 'POST',
        body: input,
      })
    },

    async list() {
      return fetchAllPages<ContactMessage>('/admin/messages')
    },

    async markRead(id, read = true) {
      return request<ContactMessage>(`/admin/messages/${id}`, {
        method: 'PATCH',
        body: { read },
        csrf: true,
      })
    },

    async remove(id) {
      await request<null>(`/admin/messages/${id}`, { method: 'DELETE', csrf: true })
    },
  }
}

async function saveTeamRequest(input: TeamMemberInput & { id?: string }): Promise<TeamMember> {
  const form = new FormData()
  const { id, ...fields } = input
  const hasAvatarFile = isDataUrl(fields.avatar)

  if (hasAvatarFile) {
    form.append('name', fields.name)
    form.append('role', fields.role)
    form.append('bio', fields.bio)
    if (fields.status) form.append('status', fields.status)
    if (fields.order !== undefined) form.append('order', String(fields.order))
    appendDataUrlFile(form, 'avatar', fields.avatar)
    if (id) form.append('_method', 'PATCH')

    return request<TeamMember>(id ? `/admin/team/${id}` : '/admin/team', {
      method: 'POST',
      body: form,
      csrf: true,
    })
  }

  const body: Record<string, unknown> = {
    name: fields.name,
    role: fields.role,
    bio: fields.bio,
  }
  if (fields.avatar !== undefined) body.avatar = fields.avatar
  if (fields.status !== undefined) body.status = fields.status
  if (fields.order !== undefined) body.order = fields.order

  return request<TeamMember>(id ? `/admin/team/${id}` : '/admin/team', {
    method: id ? 'PATCH' : 'POST',
    body,
    csrf: true,
  })
}

function createContentRepository(): ContentRepository {
  return {
    async getAbout() {
      return request<AboutContent>('/content/about')
    },

    async updateAbout(input: AboutContent) {
      return request<AboutContent>('/admin/content/about', {
        method: 'PUT',
        body: input,
        csrf: true,
      })
    },

    async listTeam(options) {
      const path = options?.scope === 'admin' ? '/admin/team' : '/content/team'
      return fetchAllPages<TeamMember>(path)
    },

    async saveTeam(input) {
      return saveTeamRequest(input)
    },

    async removeTeam(id) {
      await request<null>(`/admin/team/${id}`, { method: 'DELETE', csrf: true })
    },
  }
}

function createAdminRepository(): AdminRepository {
  return {
    async getSummary() {
      return request<AdminSummary>('/admin/dashboard')
    },
  }
}

function createDemoRepository(): DemoRepository {
  return {
    async reset() {
      // Mode HTTP tidak memiliki penyimpanan demo untuk direset.
    },
    isPersistent() {
      return false
    },
  }
}

export function createHttpRepositories(): Repositories {
  return {
    recipes: createRecipeRepository(),
    categories: createCategoryRepository(),
    users: createUserRepository(),
    contact: createContactRepository(),
    content: createContentRepository(),
    admin: createAdminRepository(),
    auth: createAuthRepository(),
    demo: createDemoRepository(),
    comments: createCommentRepository(),
  }
}
