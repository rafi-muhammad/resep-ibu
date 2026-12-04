<?php

namespace Tests\Feature;

use App\Models\AboutContent;
use App\Models\Category;
use App\Models\ContactMessage;
use App\Models\Rating;
use App\Models\Recipe;
use App\Models\RecipeComment;
use App\Models\TeamMember;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DemoSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_seeder_creates_the_frontend_fixture_data(): void
    {
        $this->seed(DemoSeeder::class);

        $this->assertSame(4, User::query()->count());
        $this->assertSame(7, Category::query()->count());
        $this->assertSame(24, Recipe::query()->count());
        $this->assertSame(6, ContactMessage::query()->count());
        $this->assertSame(3, TeamMember::query()->count());
        $this->assertSame(1, AboutContent::query()->count());
        $this->assertTrue(Rating::query()->exists());
        $this->assertSame(8, RecipeComment::query()->count());
        $this->assertSame(1, RecipeComment::query()->where('status', 'hidden')->count());

        $this->assertDatabaseHas('users', [
            'email' => 'admin@resepibu.test',
            'role' => 'admin',
            'status' => 'active',
        ]);
        $this->assertDatabaseHas('users', [
            'email' => 'pembaca1@resepibu.test',
            'role' => 'user',
            'status' => 'active',
        ]);
        $this->assertDatabaseHas('users', [
            'email' => 'pembaca2@resepibu.test',
            'status' => 'inactive',
        ]);
        $this->assertDatabaseHas('contact_messages', ['topic' => 'pertanyaan-resep']);
        $this->assertDatabaseHas('saved_recipes', ['user_id' => User::query()->where('email', 'pembaca1@resepibu.test')->value('id')]);
    }

    public function test_demo_accounts_can_log_in_and_use_the_api(): void
    {
        $this->seed(DemoSeeder::class);

        $this->spa()->postJson('/api/v1/auth/login', [
            'email' => 'admin@resepibu.test',
            'password' => 'resepibu123',
        ])->assertOk()
            ->assertJsonPath('data.role', 'admin')
            ->assertJsonPath('data.email', 'admin@resepibu.test');
    }

    public function test_about_content_and_recipe_aggregates_are_available_after_seeding(): void
    {
        $this->seed(DemoSeeder::class);

        $this->getJson('/api/v1/content/about')
            ->assertOk()
            ->assertJsonPath('data.title', 'Resep rumahan, warisan rasa untuk keluarga tercinta.');

        $recipe = Recipe::query()->where('slug', 'es-jeruk-peras')->firstOrFail();

        $this->getJson("/api/v1/recipes/{$recipe->slug}")
            ->assertOk()
            ->assertJsonPath('data.slug', 'es-jeruk-peras')
            ->assertJsonPath('data.authorId', (string) $recipe->author_id)
            ->assertJsonPath('data.ratingCount', 2);

        $rating = (float) $this->getJson("/api/v1/recipes/{$recipe->slug}")->json('data.rating');
        $this->assertGreaterThanOrEqual(1.0, $rating);
        $this->assertLessThanOrEqual(5.0, $rating);

        $this->getJson('/api/v1/content/team')
            ->assertOk()
            ->assertJsonCount(3, 'data');

        $this->getJson('/api/v1/categories')
            ->assertOk()
            ->assertJsonPath('meta.total', 7);
    }

    public function test_demo_seeder_is_idempotent(): void
    {
        $this->seed(DemoSeeder::class);
        $firstCounts = [
            User::query()->count(),
            Category::query()->count(),
            Recipe::query()->count(),
            Rating::query()->count(),
            ContactMessage::query()->count(),
            TeamMember::query()->count(),
        ];

        $this->seed(DemoSeeder::class);

        $this->assertSame($firstCounts, [
            User::query()->count(),
            Category::query()->count(),
            Recipe::query()->count(),
            Rating::query()->count(),
            ContactMessage::query()->count(),
            TeamMember::query()->count(),
        ]);
        $this->assertSame(36, (int) Recipe::query()
            ->withCount('ingredientGroups')
            ->get()
            ->sum('ingredient_groups_count'));
    }

    private function spa(): static
    {
        return $this->withHeaders([
            'Origin' => 'http://localhost:5173',
            'Accept' => 'application/json',
        ]);
    }
}
