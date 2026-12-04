<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Recipe;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class ErrorHandlingTest extends TestCase
{
    use RefreshDatabase;

    public function test_not_found_returns_a_generic_api_error_without_internal_details(): void
    {
        $response = $this->getJson('/api/v1/recipes/tidak-ada')
            ->assertNotFound()
            ->assertJsonStructure(['message', 'errors']);

        $this->assertSame('Data yang diminta tidak ditemukan.', $response->json('message'));
        $this->assertStringNotContainsString('App\\Models', $response->getContent());
        $this->assertStringNotContainsString('SQLSTATE', $response->getContent());
    }

    public function test_unknown_route_and_unsupported_method_use_the_api_error_shape(): void
    {
        $this->getJson('/api/v1/tidak-ada-sama-sekali')
            ->assertNotFound()
            ->assertJsonStructure(['message', 'errors']);

        $this->putJson('/api/v1/recipes')
            ->assertStatus(405)
            ->assertJsonPath('message', 'Metode HTTP tidak didukung untuk endpoint ini.')
            ->assertJsonStructure(['message', 'errors']);
    }

    public function test_unauthenticated_and_forbidden_requests_use_consistent_messages(): void
    {
        $this->getJson('/api/v1/auth/me')
            ->assertUnauthorized()
            ->assertJsonStructure(['message', 'errors']);

        $this->actingAs(User::factory()->create())
            ->getJson('/api/v1/admin/dashboard')
            ->assertForbidden()
            ->assertJsonPath('message', 'Akses admin diperlukan.')
            ->assertJsonStructure(['message', 'errors']);
    }

    public function test_validation_conflict_and_rate_limit_errors_stay_structured(): void
    {
        $this->postJson('/api/v1/contact', [])
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['name', 'email', 'topic', 'subject', 'message']]);

        $admin = User::factory()->create();
        $admin->forceFill(['role' => 'admin'])->save();
        $category = Category::create([
            'name' => 'Dipaka',
            'slug' => 'dipaka',
            'description' => 'Kategori yang masih dipakai.',
        ]);
        $author = User::factory()->create();
        Recipe::create([
            'slug' => 'resep-kategori-dipaka',
            'title' => 'Resep Kategori Dipaka',
            'excerpt' => 'Resep untuk menguji konflik kategori.',
            'story' => 'Cerita resep untuk menguji konflik penghapusan kategori.',
            'category_id' => $category->id,
            'author_id' => $author->id,
            'prep_minutes' => 5,
            'cook_minutes' => 5,
            'servings' => 2,
            'difficulty' => 'mudah',
            'status' => 'active',
            'popularity' => 0,
            'published_at' => now(),
        ]);

        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/categories/{$category->id}")
            ->assertStatus(409)
            ->assertJsonStructure(['message', 'errors']);

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/v1/auth/login', [
                'email' => 'gagal@example.com',
                'password' => 'salah-sekali',
            ])->assertUnauthorized();
        }

        $this->postJson('/api/v1/auth/login', [
            'email' => 'gagal@example.com',
            'password' => 'salah-sekali',
        ])->assertStatus(429)
            ->assertJsonStructure(['message', 'errors'])
            ->assertHeader('Retry-After');
    }

    public function test_unhandled_exceptions_return_a_safe_server_error(): void
    {
        Route::get('/api/v1/__uji-boom', function (): void {
            throw new \RuntimeException('rahasia internal tidak boleh bocor');
        });

        $response = $this->getJson('/api/v1/__uji-boom')
            ->assertStatus(500)
            ->assertJsonPath('message', 'Terjadi kesalahan pada server. Coba lagi beberapa saat lagi.')
            ->assertJsonStructure(['message', 'errors']);

        $this->assertStringNotContainsString('rahasia internal', $response->getContent());
        $this->assertStringNotContainsString('RuntimeException', $response->getContent());
    }
}
