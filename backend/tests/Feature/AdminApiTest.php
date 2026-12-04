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
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    use RefreshDatabase;

    private int $recipeIndex = 0;

    public function test_admin_routes_reject_anonymous_and_regular_users(): void
    {
        $this->getJson('/api/v1/admin/dashboard')->assertUnauthorized();

        $this->actingAs(User::factory()->create())
            ->getJson('/api/v1/admin/dashboard')
            ->assertForbidden()
            ->assertJsonStructure(['message', 'errors']);
    }

    public function test_dashboard_returns_only_the_ten_documented_counts(): void
    {
        $admin = $this->admin();
        $activeUser = User::factory()->create();
        $inactiveUser = User::factory()->create(['status' => 'inactive']);
        $activeCategory = $this->category('active');
        $inactiveCategory = $this->category('inactive');
        $this->recipe($activeUser, $activeCategory, ['status' => 'active']);
        $this->recipe($activeUser, $activeCategory, ['status' => 'draft']);
        $this->recipe($activeUser, $inactiveCategory, ['status' => 'inactive']);
        ContactMessage::create([
            'name' => 'Belum Dibaca',
            'email' => 'unread@example.com',
            'subject' => 'Pertanyaan',
            'message' => 'Pesan yang belum dibaca.',
        ]);
        ContactMessage::create([
            'name' => 'Sudah Dibaca',
            'email' => 'read@example.com',
            'subject' => 'Jawaban',
            'message' => 'Pesan yang sudah dibaca.',
            'read_at' => now(),
        ]);
        TeamMember::create([
            'name' => 'Tim Aktif',
            'role' => 'Editor',
            'bio' => 'Anggota aktif.',
            'position' => 1,
        ]);
        TeamMember::create([
            'name' => 'Tim Nonaktif',
            'role' => 'Penguji',
            'bio' => 'Anggota nonaktif.',
            'status' => 'inactive',
            'position' => 2,
        ]);
        $activeUser->savedRecipes()->syncWithoutDetaching([
            Recipe::query()->where('status', 'active')->value('id'),
        ]);

        $data = $this->actingAs($admin)
            ->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->json('data');

        $this->assertSame([
            'recipes',
            'activeRecipes',
            'draftRecipes',
            'categories',
            'users',
            'activeUsers',
            'messages',
            'unreadMessages',
            'teamMembers',
            'savedRecipes',
        ], array_keys($data));
        $this->assertSame([
            'recipes' => 3,
            'activeRecipes' => 1,
            'draftRecipes' => 1,
            'categories' => 2,
            'users' => 3,
            'activeUsers' => 2,
            'messages' => 2,
            'unreadMessages' => 1,
            'teamMembers' => 2,
            'savedRecipes' => 1,
        ], $data);
    }

    public function test_admin_recipe_filters_status_and_updates_first_publication_date(): void
    {
        $admin = $this->admin();
        $author = User::factory()->create();
        $category = $this->category();
        $draft = $this->recipe($author, $category, [
            'title' => 'Resep Draft',
            'excerpt' => 'Ringkasan pencarian khusus.',
            'status' => 'draft',
            'published_at' => null,
        ]);
        $this->recipe($author, $category, ['title' => 'Resep Aktif']);
        $otherCategory = $this->category();
        $this->recipe($author, $otherCategory, [
            'title' => 'Resep Draft Lain',
            'status' => 'draft',
        ]);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/recipes?q=pencarian&status=draft&category='.$category->slug)
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', (string) $draft->id);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/recipes?perPage=201')
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['perPage']]);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/recipes/{$draft->id}/status", ['status' => 'active'])
            ->assertOk()
            ->assertJsonPath('data.status', 'active');
        $firstPublication = $draft->fresh()->published_at;
        $this->assertNotNull($firstPublication);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/recipes/{$draft->id}/status", ['status' => 'inactive'])
            ->assertOk();
        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/recipes/{$draft->id}/status", ['status' => 'active'])
            ->assertOk();
        $this->assertTrue($firstPublication->equalTo($draft->fresh()->published_at));

        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/recipes/{$draft->id}")
            ->assertOk()
            ->assertJsonPath('data', null);
        $this->assertDatabaseMissing('recipes', ['id' => $draft->id]);
    }

    public function test_admin_category_crud_keeps_slug_stable_and_returns_conflicts(): void
    {
        $admin = $this->admin();
        $created = $this->actingAs($admin)
            ->postJson('/api/v1/admin/categories', [
                'name' => 'Kue Rumahan',
                'description' => 'Kumpulan kue untuk keluarga.',
            ])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'kue-rumahan')
            ->assertJsonPath('data.status', 'active')
            ->assertJsonPath('data.recipeCount', 0);

        $categoryId = $created->json('data.id');
        $this->actingAs($admin)
            ->postJson('/api/v1/admin/categories', [
                'name' => 'kue rumahan',
                'description' => 'Nama yang berbenturan.',
            ])
            ->assertStatus(409)
            ->assertJsonStructure(['message', 'errors' => ['name']]);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/categories/{$categoryId}", [
                'name' => 'Kue Mingguan',
                'description' => 'Resep kue untuk akhir pekan.',
                'status' => 'inactive',
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Kue Mingguan')
            ->assertJsonPath('data.slug', 'kue-rumahan')
            ->assertJsonPath('data.status', 'inactive');

        $category = Category::query()->findOrFail($categoryId);
        $recipe = $this->recipe(User::factory()->create(), $category, ['status' => 'inactive']);
        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/categories/{$categoryId}")
            ->assertStatus(409)
            ->assertJsonStructure(['message', 'errors' => ['category']]);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/categories?q=Kue&status=inactive')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', (string) $categoryId);

        $unusedCategory = $this->category();
        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/categories/{$unusedCategory->id}")
            ->assertOk();
        $this->assertDatabaseMissing('categories', ['id' => $unusedCategory->id]);
        $this->assertDatabaseHas('recipes', ['id' => $recipe->id]);
    }

    public function test_admin_user_search_and_status_updates_hide_password_and_block_self_deactivation(): void
    {
        $admin = $this->admin();
        $target = User::factory()->create([
            'name' => 'Target Reader',
            'email' => 'target@example.com',
        ]);

        $response = $this->actingAs($admin)
            ->getJson('/api/v1/admin/users?q=target&status=active')
            ->assertOk()
            ->assertJsonPath('meta.total', 1);
        $userData = $response->json('data.0');
        $this->assertSame((string) $target->id, $userData['id']);
        $this->assertArrayNotHasKey('password', $userData);
        $this->assertArrayNotHasKey('remember_token', $userData);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/users/{$target->id}/status", ['status' => 'inactive'])
            ->assertOk()
            ->assertJsonPath('data.status', 'inactive');
        $this->assertSame('inactive', $target->fresh()->status);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/users/{$admin->id}/status", ['status' => 'inactive'])
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['status']]);
        $this->assertSame('active', $admin->fresh()->status);
    }

    public function test_admin_messages_filter_read_at_update_state_and_delete(): void
    {
        $admin = $this->admin();
        $unread = ContactMessage::create([
            'name' => 'Belum Dibaca',
            'email' => 'unread@example.com',
            'subject' => 'Pertanyaan',
            'message' => 'Pesan untuk daftar admin.',
        ]);
        $read = ContactMessage::create([
            'name' => 'Sudah Dibaca',
            'email' => 'read@example.com',
            'subject' => 'Informasi',
            'message' => 'Pesan yang sudah dibaca.',
            'read_at' => now(),
        ]);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/messages?read=unread')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.read', false)
            ->assertJsonPath('data.0.id', (string) $unread->id);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/messages/{$unread->id}", ['read' => true])
            ->assertOk()
            ->assertJsonPath('data.read', true);
        $firstReadAt = $unread->fresh()->read_at;
        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/messages/{$unread->id}", ['read' => true])
            ->assertOk();
        $this->assertTrue($firstReadAt->equalTo($unread->fresh()->read_at));
        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/messages/{$unread->id}", ['read' => false])
            ->assertOk()
            ->assertJsonPath('data.read', false);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/messages?read=read')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', (string) $read->id);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/messages/{$read->id}", ['read' => 'yes'])
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['read']]);
        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/messages/{$read->id}")
            ->assertOk();
        $this->assertDatabaseMissing('contact_messages', ['id' => $read->id]);
    }

    public function test_admin_about_content_upserts_singleton_and_validates_nested_values(): void
    {
        $admin = $this->admin();
        $this->actingAs($admin)->getJson('/api/v1/admin/content/about')->assertNotFound();

        $payload = [
            'title' => 'Tentang Resep Ibu',
            'intro' => 'Kumpulan resep rumahan.',
            'story' => ['Paragraf satu.', 'Paragraf dua.'],
            'values' => [
                ['title' => 'Jelas', 'description' => 'Resep mudah diikuti.'],
            ],
        ];

        $this->actingAs($admin)
            ->putJson('/api/v1/admin/content/about', $payload)
            ->assertOk()
            ->assertJsonPath('data.title', 'Tentang Resep Ibu')
            ->assertJsonPath('data.story.1', 'Paragraf dua.')
            ->assertJsonPath('data.values.0.description', 'Resep mudah diikuti.');

        $invalid = $payload;
        $invalid['title'] = str_repeat('T', 121);
        $invalid['values'][0]['description'] = str_repeat('D', 501);
        $this->actingAs($admin)
            ->putJson('/api/v1/admin/content/about', $invalid)
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['title', 'values.0.description']]);

        $this->assertSame(1, AboutContent::query()->count());
    }

    public function test_admin_team_crud_supports_status_filtering_and_stable_order(): void
    {
        $admin = $this->admin();
        TeamMember::create([
            'name' => 'Anggota Lebih Dulu',
            'role' => 'Penguji',
            'bio' => 'Sudah menjadi anggota.',
            'position' => 2,
        ]);
        $created = $this->actingAs($admin)
            ->postJson('/api/v1/admin/team', [
                'name' => 'Anggota Baru',
                'role' => 'Editor',
                'bio' => 'Menyunting resep keluarga.',
            ])
            ->assertCreated()
            ->assertJsonPath('data.order', 3)
            ->assertJsonPath('data.status', 'active')
            ->assertJsonPath('data.avatar', AvatarPreset::Default->value);

        $memberId = $created->json('data.id');
        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/team/{$memberId}", [
                'name' => 'Anggota Diperbarui',
                'status' => 'inactive',
                'order' => 0,
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Anggota Diperbarui')
            ->assertJsonPath('data.order', 0)
            ->assertJsonPath('data.status', 'inactive');

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/team?q=Diperbarui&status=inactive')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', (string) $memberId);

        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/team/{$memberId}")
            ->assertOk();
        $this->assertDatabaseMissing('team_members', ['id' => $memberId]);
    }

    private function admin(): User
    {
        $user = User::factory()->create();
        $user->forceFill(['role' => 'admin'])->save();

        return $user;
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
    private function recipe(User $author, Category $category, array $attributes = []): Recipe
    {
        $index = ++$this->recipeIndex;

        return Recipe::create(array_merge([
            'slug' => "resep-{$index}",
            'title' => "Resep {$index}",
            'excerpt' => 'Ringkasan resep untuk pengujian.',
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
}
