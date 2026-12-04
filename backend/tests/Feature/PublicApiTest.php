<?php

namespace Tests\Feature;

use App\Enums\AvatarPreset;
use App\Models\AboutContent;
use App\Models\Category;
use App\Models\ContactMessage;
use App\Models\Recipe;
use App\Models\TeamMember;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

class PublicApiTest extends TestCase
{
    use RefreshDatabase;

    private int $recipeIndex = 0;

    public function test_recipe_listing_filters_public_records_and_searches_titles_and_content(): void
    {
        $category = $this->category();
        $author = User::factory()->create();
        $match = $this->recipe($category, $author, [
            'title' => 'Soto Ayam',
            'excerpt' => 'Kuah hangat',
            'story' => 'Cerita tentang rawon',
        ]);
        $ingredientGroup = $match->ingredientGroups()->create(['title' => null, 'position' => 1]);
        $ingredientGroup->ingredients()->create(['item' => 'Rawon spice', 'position' => 1]);
        $this->recipe($category, $author, ['title' => 'Rawon Daging']);
        $this->recipe($category, $author, ['status' => 'inactive']);
        $inactiveCategory = $this->category('inactive');
        $this->recipe($inactiveCategory, $author, ['title' => 'Soto Tersembunyi']);

        $this->getJson('/api/v1/recipes?q=SOTO&category='.$category->slug)
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', (string) $match->id)
            ->assertJsonPath('data.0.story', 'Cerita tentang rawon')
            ->assertJsonPath('data.0.ingredients.0.items.0', 'Rawon spice')
            ->assertJsonPath('data.0.steps', []);

        $this->getJson('/api/v1/recipes?q=SOTO&category='.$category->id)
            ->assertOk()
            ->assertJsonPath('meta.total', 1);

        $response = $this->getJson('/api/v1/recipes?q=rawon');
        $this->assertSame(2, $response->assertOk()->json('meta.total'));
        $this->assertSame('Rawon Daging', $response->json('data.0.title'));

        $this->getJson('/api/v1/recipes?q=rawon+spice')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', (string) $match->id);

        $this->getJson('/api/v1/recipes?sort=popular')
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['sort']]);
        $this->getJson('/api/v1/categories?perPage=101')
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['perPage']]);
    }

    public function test_recipe_sorting_pagination_and_nullable_fields_match_the_frontend_dto(): void
    {
        $category = $this->category();
        $author = User::factory()->create();
        $older = $this->recipe($category, $author, [
            'title' => 'Ayam Bakar',
            'published_at' => now()->subDays(3),
            'popularity' => 2,
            'story' => null,
        ]);
        $latest = $this->recipe($category, $author, [
            'title' => 'Soto Betawi',
            'published_at' => now()->subDay(),
            'popularity' => 10,
        ]);
        $popularByTitle = $this->recipe($category, $author, [
            'title' => 'Rawon',
            'published_at' => now()->subDays(2),
            'popularity' => 10,
        ]);

        $this->getJson('/api/v1/recipes?sort=terbaru&perPage=1&page=2')
            ->assertOk()
            ->assertJsonPath('meta.page', 2)
            ->assertJsonPath('meta.perPage', 1)
            ->assertJsonPath('meta.total', 3)
            ->assertJsonPath('data.0.id', (string) $this->recipeId('Rawon'));

        $this->getJson('/api/v1/recipes?sort=populer&perPage=1')
            ->assertOk()
            ->assertJsonPath('data.0.id', (string) $popularByTitle->id);

        $this->getJson('/api/v1/recipes?sort=az&page=99&perPage=1')
            ->assertOk()
            ->assertJsonPath('meta.page', 3)
            ->assertJsonPath('data.0.id', (string) $latest->id);

        $response = $this->getJson('/api/v1/recipes?q=Ayam');
        $this->assertSame((string) $older->id, $response->assertOk()->json('data.0.id'));
        $this->assertSame('', $response->json('data.0.story'));
        $this->assertStringContainsString('/media/recipes/', $response->json('data.0.image'));
    }

    public function test_categories_expose_active_recipe_counts_and_hide_inactive_categories(): void
    {
        $active = $this->category('active');
        $inactive = $this->category('inactive');
        $author = User::factory()->create();
        $this->recipe($active, $author);
        $this->recipe($active, $author, ['status' => 'inactive']);
        $this->recipe($inactive, $author);

        $this->getJson('/api/v1/categories')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', (string) $active->id)
            ->assertJsonPath('data.0.recipeCount', 1);

        $this->getJson('/api/v1/categories/'.$inactive->slug)->assertNotFound();
    }

    public function test_recipe_details_and_author_response_only_expose_public_active_data(): void
    {
        $category = $this->category();
        $author = User::factory()->create([
            'email' => 'private@example.com',
            'role' => 'admin',
            'avatar_path' => null,
        ]);
        $recipe = $this->recipe($category, $author, [
            'slug' => 'soto-spesial',
            'published_at' => null,
        ]);
        $recipe->steps()->create(['body' => 'Rebus hingga matang.', 'position' => 1]);

        $this->getJson('/api/v1/recipes/soto-spesial')
            ->assertOk()
            ->assertJsonPath('data.authorId', (string) $author->id)
            ->assertJsonPath('data.publishedAt', $recipe->created_at->toIso8601String())
            ->assertJsonPath('data.steps.0', 'Rebus hingga matang.');

        $authorResponse = $this->getJson('/api/v1/authors/'.$author->id);
        $authorData = $authorResponse->assertOk()->json('data');
        $this->assertSame(['id', 'name', 'avatar'], array_keys($authorData));
        $this->assertSame(AvatarPreset::Default->value, $authorData['avatar']);

        $recipe->forceFill(['status' => 'inactive'])->save();
        $this->getJson('/api/v1/recipes/soto-spesial')->assertNotFound();
        $this->getJson('/api/v1/authors/'.$author->id)->assertNotFound();
    }

    public function test_about_and_team_content_are_public_and_team_list_is_paginated(): void
    {
        $this->getJson('/api/v1/content/about')->assertNotFound();

        AboutContent::create([
            'id' => 1,
            'title' => 'Tentang Resep Ibu',
            'intro' => 'Cerita keluarga',
            'story' => ['Paragraf pertama'],
            'values' => ['Hangat'],
        ]);

        TeamMember::create([
            'name' => 'Anggota Aktif',
            'role' => 'Koki',
            'bio' => 'Menjaga resep keluarga.',
            'status' => 'active',
            'position' => 2,
        ]);
        TeamMember::create([
            'name' => 'Anggota Tersembunyi',
            'role' => 'Editor',
            'bio' => 'Tidak tampil untuk publik.',
            'status' => 'inactive',
            'position' => 1,
        ]);

        $this->getJson('/api/v1/content/about')
            ->assertOk()
            ->assertJsonPath('data.story.0', 'Paragraf pertama')
            ->assertJsonPath('data.values.0', 'Hangat');

        $this->getJson('/api/v1/content/team?perPage=1')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.name', 'Anggota Aktif')
            ->assertJsonPath('data.0.avatar', AvatarPreset::Default->value);
    }

    public function test_contact_submission_validates_persists_and_returns_unread_message(): void
    {
        $this->postJson('/api/v1/contact', [
            'name' => 'Pengunjung',
            'email' => 'pengunjung@example.com',
            'topic' => 'pertanyaan-resep',
            'subject' => 'Pertanyaan resep',
            'message' => 'Saya ingin bertanya tentang resep ini.',
        ])->assertCreated()
            ->assertJsonPath('data.name', 'Pengunjung')
            ->assertJsonPath('data.topic', 'pertanyaan-resep')
            ->assertJsonPath('data.read', false);

        $this->assertDatabaseHas('contact_messages', [
            'email' => 'pengunjung@example.com',
            'topic' => 'pertanyaan-resep',
            'read_at' => null,
        ]);

        $this->postJson('/api/v1/contact', [
            'name' => 'X',
            'email' => 'invalid',
            'subject' => '',
            'message' => 'short',
        ])->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['name', 'email', 'subject', 'message', 'topic']]);

        $this->postJson('/api/v1/contact', [
            'name' => 'Pengunjung',
            'email' => 'pengunjung@example.com',
            'topic' => 'tidak-ada',
            'subject' => 'Pertanyaan resep',
            'message' => 'Saya ingin bertanya tentang resep ini.',
        ])->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['topic']]);
    }

    public function test_contact_submission_is_rate_limited_per_ip(): void
    {
        RateLimiter::clear('contact|127.0.0.1');

        $payload = [
            'name' => 'Pengunjung',
            'email' => 'pengunjung@example.com',
            'topic' => 'lainnya',
            'subject' => 'Pertanyaan resep',
            'message' => 'Saya ingin bertanya tentang resep ini.',
        ];

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/v1/contact', $payload)->assertCreated();
        }

        $this->postJson('/api/v1/contact', $payload)->assertStatus(429);
        $this->assertSame(5, ContactMessage::query()->count());
    }

    private function category(string $status = 'active'): Category
    {
        $index = Category::query()->count() + 1;

        return Category::create([
            'name' => "Kategori {$index}",
            'slug' => "kategori-{$index}",
            'description' => 'Kategori untuk pengujian.',
            'status' => $status,
        ]);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function recipe(Category $category, User $author, array $attributes = []): Recipe
    {
        $index = ++$this->recipeIndex;

        return Recipe::create(array_merge([
            'slug' => "resep-{$index}",
            'title' => "Resep {$index}",
            'excerpt' => 'Deskripsi singkat resep.',
            'category_id' => $category->id,
            'author_id' => $author->id,
            'prep_minutes' => 10,
            'cook_minutes' => 20,
            'servings' => 4,
            'difficulty' => 'mudah',
            'status' => 'active',
            'popularity' => 0,
            'published_at' => now(),
        ], $attributes));
    }

    private function recipeId(string $title): int
    {
        return (int) Recipe::query()->where('title', $title)->value('id');
    }
}
