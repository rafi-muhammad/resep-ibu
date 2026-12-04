<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Recipe;
use App\Models\RecipeComment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CommentApiTest extends TestCase
{
    use RefreshDatabase;

    private int $index = 0;

    public function test_guests_can_read_only_visible_comments_with_pagination(): void
    {
        $recipe = $this->recipe();
        $author = User::factory()->create(['name' => 'Pembaca Uji']);
        $other = User::factory()->create();

        foreach (range(1, 6) as $position) {
            $this->comment($recipe, $author, ['body' => "Komentar tampil {$position}"]);
        }
        $this->comment($recipe, $other, ['body' => 'Komentar sembunyi', 'status' => 'hidden']);

        $first = $this->getJson("/api/v1/recipes/{$recipe->slug}/comments")
            ->assertOk()
            ->assertJsonPath('meta.total', 6)
            ->assertJsonPath('meta.totalPages', 2)
            ->assertJsonPath('meta.perPage', 5)
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('data.0.author.name', 'Pembaca Uji')
            ->assertJsonStructure(['data' => [['id', 'recipeId', 'authorId', 'author', 'body', 'status', 'createdAt', 'updatedAt']]]);

        $this->assertSame('Komentar tampil 6', $first->json('data.0.body'));
    }

    public function test_comment_list_returns_not_found_for_unknown_or_inactive_recipes(): void
    {
        $draft = $this->recipe(['status' => 'draft']);

        $this->getJson('/api/v1/recipes/tidak-ada/comments')->assertNotFound();
        $this->getJson("/api/v1/recipes/{$draft->slug}/comments")->assertNotFound();
    }

    public function test_guest_cannot_post_a_comment(): void
    {
        $recipe = $this->recipe();

        $this->postJson("/api/v1/recipes/{$recipe->slug}/comments", ['body' => 'Halo'])
            ->assertUnauthorized();
    }

    public function test_comment_body_is_validated_and_trimmed(): void
    {
        $recipe = $this->recipe();
        $user = User::factory()->create();

        foreach (['', 'ab', str_repeat('a', 1001)] as $body) {
            $this->actingAs($user)
                ->postJson("/api/v1/recipes/{$recipe->slug}/comments", ['body' => $body])
                ->assertUnprocessable()
                ->assertJsonStructure(['message', 'errors' => ['body']]);
        }

        $this->actingAs($user)
            ->postJson("/api/v1/recipes/{$recipe->slug}/comments", ['body' => '  Enak sekali!  '])
            ->assertCreated()
            ->assertJsonPath('data.body', 'Enak sekali!')
            ->assertJsonPath('data.authorId', (string) $user->id)
            ->assertJsonPath('data.status', 'visible');
    }

    public function test_author_can_edit_and_delete_own_comment_only(): void
    {
        $recipe = $this->recipe();
        $author = User::factory()->create();
        $other = User::factory()->create();
        $comment = $this->comment($recipe, $author);

        $this->actingAs($other)
            ->patchJson("/api/v1/comments/{$comment->id}", ['body' => 'Diubah orang lain'])
            ->assertForbidden();

        $this->actingAs($other)
            ->deleteJson("/api/v1/comments/{$comment->id}")
            ->assertForbidden();

        $this->actingAs($author)
            ->patchJson("/api/v1/comments/{$comment->id}", ['body' => 'Sudah saya perbarui.'])
            ->assertOk()
            ->assertJsonPath('data.body', 'Sudah saya perbarui.');

        $this->actingAs($author)
            ->deleteJson("/api/v1/comments/{$comment->id}")
            ->assertOk();

        $this->assertDatabaseCount('recipe_comments', 0);
    }

    public function test_admin_can_hide_and_delete_comments(): void
    {
        $recipe = $this->recipe();
        $author = User::factory()->create();
        $admin = User::factory()->create();
        $admin->forceFill(['role' => 'admin'])->save();
        $comment = $this->comment($recipe, $author);

        $this->actingAs($author)
            ->getJson('/api/v1/admin/comments')
            ->assertForbidden();

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/comments?status=visible')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.recipe.slug', $recipe->slug);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/comments/{$comment->id}", ['status' => 'hidden'])
            ->assertOk()
            ->assertJsonPath('data.status', 'hidden');

        $this->getJson("/api/v1/recipes/{$recipe->slug}/comments")
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/comments/{$comment->id}")
            ->assertOk();

        $this->assertDatabaseCount('recipe_comments', 0);
    }

    public function test_comment_author_dto_does_not_leak_private_fields(): void
    {
        $recipe = $this->recipe();
        $user = User::factory()->create(['email' => 'rahasia@example.com']);
        $this->comment($recipe, $user);

        $response = $this->getJson("/api/v1/recipes/{$recipe->slug}/comments")->assertOk();

        $this->assertArrayNotHasKey('email', $response->json('data.0.author'));
        $this->assertArrayNotHasKey('role', $response->json('data.0.author'));
        $this->assertStringNotContainsString('rahasia@example.com', $response->getContent());
    }

    public function test_deleting_a_recipe_cascades_its_comments(): void
    {
        $recipe = $this->recipe();
        $user = User::factory()->create();
        $this->comment($recipe, $user);

        $recipe->delete();

        $this->assertDatabaseCount('recipe_comments', 0);
    }

    public function test_detail_exposes_the_viewer_rating(): void
    {
        $recipe = $this->recipe();
        $user = User::factory()->create();

        $this->getJson("/api/v1/recipes/{$recipe->slug}")
            ->assertOk()
            ->assertJsonPath('data.viewerRating', null);

        $this->actingAs($user)
            ->postJson("/api/v1/recipes/{$recipe->slug}/ratings", ['score' => 4])
            ->assertCreated()
            ->assertJsonPath('data.viewerRating', 4);

        $this->actingAs($user)
            ->getJson("/api/v1/recipes/{$recipe->slug}")
            ->assertOk()
            ->assertJsonPath('data.viewerRating', 4);

        $this->actingAs($user)
            ->deleteJson("/api/v1/recipes/{$recipe->slug}/ratings")
            ->assertOk()
            ->assertJsonPath('data.viewerRating', null);
    }

    private function category(): Category
    {
        $index = ++$this->index;

        return Category::create([
            'name' => "Kategori Komentar {$index}",
            'slug' => "kategori-komentar-{$index}",
            'description' => 'Kategori uji komentar.',
            'status' => 'active',
        ]);
    }

    private function recipe(array $attributes = []): Recipe
    {
        $index = ++$this->index;

        return Recipe::create($attributes + [
            'slug' => "resep-komentar-{$index}",
            'title' => "Resep Komentar {$index}",
            'excerpt' => 'Resep untuk menguji komentar.',
            'story' => 'Cerita resep yang dipakai untuk pengujian komentar.',
            'category_id' => $this->category()->id,
            'author_id' => User::factory()->create()->id,
            'prep_minutes' => 10,
            'cook_minutes' => 15,
            'servings' => 2,
            'difficulty' => 'mudah',
            'status' => 'active',
            'popularity' => 0,
            'published_at' => now(),
        ]);
    }

    private function comment(Recipe $recipe, User $user, array $attributes = []): RecipeComment
    {
        return RecipeComment::create($attributes + [
            'recipe_id' => $recipe->id,
            'user_id' => $user->id,
            'body' => 'Komentar uji yang cukup panjang.',
            'status' => 'visible',
        ]);
    }
}
