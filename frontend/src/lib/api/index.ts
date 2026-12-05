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
const useMock = (env.VITE_USE_MOCK ?? 'false').toLowerCase() === 'true'

/**
 * Instance tunggal untuk aplikasi. Default memakai backend Laravel lewat
 * adapter HTTP; set `VITE_USE_MOCK=true` hanya untuk unit test atau E2E
 * mode mock.
 */
export const repositories = useMock ? createMockRepositories() : createHttpRepositories()
