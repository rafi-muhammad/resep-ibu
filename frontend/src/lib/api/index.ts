import { createHttpRepositories } from './http'
import { createMockRepositories, DEMO_PASSWORD } from './mock'

export { ApiError, type ApiErrorCode, type ApiErrorOptions } from './errors'
export { createMockRepositories, DEMO_PASSWORD }
export type {
  AdminRepository,
  AuthRepository,
  CategoryRepository,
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
  RepositoryScopeOptions,
  TeamMemberInput,
  UpdateCategoryInput,
  UpdateProfileInput,
  UserRepository,
} from './repositories'
export type {
  AboutContent,
  AdminSummary,
  Author,
  Category,
  ContactMessage,
  IngredientGroup,
  Paginated,
  Recipe,
  RecipeSort,
  RecipeStatus,
  Role,
  Status,
  TeamMember,
  User,
} from './types'

const env = import.meta.env as Record<string, string | undefined>
const useMock = (env.VITE_USE_MOCK ?? 'true').toLowerCase() !== 'false'

/**
 * Instance tunggal untuk aplikasi. Default memakai repository mock agar
 * pengujian Phase 1 tetap berjalan; set `VITE_USE_MOCK=false` untuk
 * menghubungkan UI ke backend Laravel lewat adapter HTTP.
 */
export const repositories = useMock ? createMockRepositories() : createHttpRepositories()
