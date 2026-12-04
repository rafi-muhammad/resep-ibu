import type {
  AboutContent,
  AdminSummary,
  Author,
  Category,
  ContactMessage,
  ContactTopic,
  CommentStatus,
  IngredientGroup,
  Paginated,
  Recipe,
  RecipeComment,
  RecipeSort,
  RecipeStatus,
  Status,
  TeamMember,
  User,
} from './types'
export interface RecipeQuery {
  q?: string
  /** Slug atau ID kategori. */
  category?: string
  sort?: RecipeSort
  page?: number
  perPage?: number
  status?: RecipeStatus
  /** Konteks endpoint: publik (default) atau admin (semua status). */
  scope?: 'public' | 'admin'
}

export interface RepositoryScopeOptions {
  scope?: 'public' | 'admin'
}

export interface CreateRecipeInput {
  title: string
  excerpt: string
  story: string
  categoryId: string
  /** Bila kosong, memakai `/media/recipes/<slug>.webp`. */
  image?: string
  prepMinutes: number
  cookMinutes: number
  servings: number
  difficulty: Recipe['difficulty']
  ingredients: IngredientGroup[]
  steps: string[]
  status?: RecipeStatus
}

export interface CreateCategoryInput {
  name: string
  description: string
  image?: string
  status?: Status
}

export interface UpdateCategoryInput {
  name?: string
  description?: string
  image?: string
  status?: Status
}

export interface UpdateProfileInput {
  name?: string
  email?: string
  bio?: string
  avatar?: string
}

export interface CreateContactMessageInput {
  name: string
  email: string
  topic: ContactTopic
  subject: string
  message: string
}

export interface TeamMemberInput {
  name: string
  role: string
  bio: string
  avatar?: string
  status?: Status
  order?: number
}

export interface RegisterInput {
  name: string
  email: string
  password: string
}

export interface RecipeRepository {
  list(query?: RecipeQuery): Promise<Paginated<Recipe>>
  getBySlug(slug: string): Promise<Recipe | null>
  listByAuthor(authorId: string): Promise<Recipe[]>
  create(input: CreateRecipeInput, authorId: string): Promise<Recipe>
  updateStatus(id: string, status: RecipeStatus): Promise<Recipe>
  remove(id: string, options?: { scope?: 'admin' | 'owned' }): Promise<void>
  listSaved(userId: string): Promise<Recipe[]>
  save(userId: string, recipeId: string): Promise<void>
  unsave(userId: string, recipeId: string): Promise<void>
  rate(slug: string, score: number): Promise<Recipe>
  removeRating(slug: string): Promise<Recipe>
}

export interface CommentQuery {
  status?: 'all' | CommentStatus
  q?: string
  page?: number
  perPage?: number
}

export interface CommentRepository {
  list(recipeSlug: string, page?: number, perPage?: number): Promise<Paginated<RecipeComment>>
  create(recipeSlug: string, body: string): Promise<RecipeComment>
  update(id: string, body: string): Promise<RecipeComment>
  remove(id: string): Promise<void>
  listForAdmin(query?: CommentQuery): Promise<Paginated<RecipeComment>>
  setStatus(id: string, status: CommentStatus): Promise<RecipeComment>
}

export interface CategoryRepository {
  list(options?: RepositoryScopeOptions): Promise<Category[]>
  getBySlug(slug: string): Promise<Category | null>
  create(input: CreateCategoryInput): Promise<Category>
  update(id: string, input: UpdateCategoryInput): Promise<Category>
  remove(id: string): Promise<void>
}

export interface UserRepository {
  list(): Promise<User[]>
  getById(id: string): Promise<Author | null>
  updateProfile(id: string, input: UpdateProfileInput): Promise<User>
  updateStatus(id: string, status: Status): Promise<User>
}

export interface ContactRepository {
  create(input: CreateContactMessageInput): Promise<ContactMessage>
  list(): Promise<ContactMessage[]>
  markRead(id: string, read?: boolean): Promise<ContactMessage>
  remove(id: string): Promise<void>
}

export interface ContentRepository {
  getAbout(): Promise<AboutContent>
  updateAbout(input: AboutContent): Promise<AboutContent>
  listTeam(options?: RepositoryScopeOptions): Promise<TeamMember[]>
  saveTeam(input: TeamMemberInput & { id?: string }): Promise<TeamMember>
  removeTeam(id: string): Promise<void>
}

export interface AdminRepository {
  getSummary(): Promise<AdminSummary>
}

export interface DemoRepository {
  reset(): Promise<void>
  isPersistent(): boolean
}

/**
 * Kontrak autentikasi disiapkan untuk M1-07.
 * Implementasi mock tidak dibuat pada M1-06 karena autentikasi di luar scope.
 */
export interface AuthRepository {
  login(email: string, password: string): Promise<User>
  register(input: RegisterInput): Promise<User>
  logout(): Promise<void>
  getSession(): Promise<User | null>
  updateProfile(input: UpdateProfileInput): Promise<User>
  changePassword(currentPassword: string, newPassword: string): Promise<void>
}

export interface Repositories {
  recipes: RecipeRepository
  categories: CategoryRepository
  users: UserRepository
  contact: ContactRepository
  content: ContentRepository
  admin: AdminRepository
  auth: AuthRepository
  demo: DemoRepository
  comments: CommentRepository
}
