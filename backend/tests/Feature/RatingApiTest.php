<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Rating;
use App\Models\Recipe;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RatingApiTest extends TestCase
{
    use RefreshDatabase;

    private int $recipeIndex = 0;

    public function test_guest_cannot_rate_a_recipe(): void
    {
        $recipe = $this->recipe();

        $this->postJson("/api/v1/recipes/{$recipe->slug}/ratings", ['score' => 5])
            ->assertUnauthorized();
    }

    public function test_score_must_be_between_one_and_five(): void
    {
        $recipe = $this->recipe();
        $user = User::factory()->create();

        foreach ([0, 6, '5,5', null, 2.5] as $score) {
            $this->actingAs($user)
                ->postJson("/api/v1/recipes/{$recipe->slug}/ratings", ['score' => $score])
                ->assertUnprocessable()
                ->assertJsonStructure(['message', 'errors' => ['score']]);
        }

        $this->assertSame(0, Rating::query()->count());
    }

    public function test_inactive_recipe_or_inactive_category_is_not_rateable(): void
    {
        $user = User::factory()->create();
        $inactiveRecipe = $this->recipe(['status' => 'draft']);
        $inactiveCategory = $this->category(['status' => 'inactive']);
        $hiddenRecipe = $this->recipe([], $inactiveCategory);

        $this->actingAs($user)
            ->postJson("/api/v1/recipes/{$inactiveRecipe->slug}/ratings", ['score' => 4])
            ->assertNotFound();

        $this->actingAs($user)
            ->postJson("/api/v1/recipes/{$hiddenRecipe->slug}/ratings", ['score' => 4])
            ->assertNotFound();

        $this->assertSame(0, Rating::query()->count());
    }

    public function test_author_cannot_rate_their_own_recipe(): void
    {
        $author = User::factory()->create();
        $recipe = $this->recipe([], null, $author);

        $this->actingAs($author)
            ->postJson("/api/v1/recipes/{$recipe->slug}/ratings", ['score' => 5])
            ->assertForbidden();

        $this->assertSame(0, Rating::query()->count());
    }

    public function test_rating_is_created_and_exposed_in_recipe_responses(): void
    {
        $recipe = $this->recipe();
        $first = User::factory()->create();
        $second = User::factory()->create();

        $this->actingAs($first)
            ->postJson("/api/v1/recipes/{$recipe->slug}/ratings", ['score' => 5])
            ->assertCreated()
            ->assertJsonPath('data.rating', 5)
            ->assertJsonPath('data.ratingCount', 1);

        $this->actingAs($second)
            ->postJson("/api/v1/recipes/{$recipe->slug}/ratings", ['score' => 4])
            ->assertCreated()
            ->assertJsonPath('data.rating', 4.5)
            ->assertJsonPath('data.ratingCount', 2);

        $this->assertSame(2, Rating::query()->where('recipe_id', $recipe->id)->count());

        $this->getJson("/api/v1/recipes/{$recipe->slug}")
            ->assertOk()
            ->assertJsonPath('data.rating', 4.5)
            ->assertJsonPath('data.ratingCount', 2);

        $this->getJson('/api/v1/recipes')
            ->assertOk()
            ->assertJsonPath('data.0.rating', 4.5)
            ->assertJsonPath('data.0.ratingCount', 2);
    }

    public function test_repeat_rating_updates_the_existing_score(): void
    {
        $recipe = $this->recipe();
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson("/api/v1/recipes/{$recipe->slug}/ratings", ['score' => 2])
            ->assertCreated();

        $this->actingAs($user)
            ->postJson("/api/v1/recipes/{$recipe->slug}/ratings", ['score' => 5])
            ->assertOk()
            ->assertJsonPath('data.rating', 5)
            ->assertJsonPath('data.ratingCount', 1);

        $this->assertSame(1, Rating::query()->where('recipe_id', $recipe->id)->count());
        $this->assertSame(5, Rating::query()->where('user_id', $user->id)->value('score'));
    }

    public function test_deleting_a_rating_recalculates_the_aggregates(): void
    {
        $recipe = $this->recipe();
        $first = User::factory()->create();
        $second = User::factory()->create();

        Rating::create(['recipe_id' => $recipe->id, 'user_id' => $first->id, 'score' => 3]);
        Rating::create(['recipe_id' => $recipe->id, 'user_id' => $second->id, 'score' => 5]);

        $this->actingAs($first)
            ->deleteJson("/api/v1/recipes/{$recipe->slug}/ratings")
            ->assertOk()
            ->assertJsonPath('data.rating', 5)
            ->assertJsonPath('data.ratingCount', 1);

        $this->assertDatabaseMissing('ratings', [
            'recipe_id' => $recipe->id,
            'user_id' => $first->id,
        ]);
    }

    public function test_deleting_a_recipe_cascades_its_ratings(): void
    {
        $recipe = $this->recipe();
        $user = User::factory()->create();
        Rating::create(['recipe_id' => $recipe->id, 'user_id' => $user->id, 'score' => 4]);

        $recipe->delete();

        $this->assertDatabaseCount('ratings', 0);
    }

    private function category(array $attributes = []): Category
    {
        $index = ++$this->recipeIndex;

        return Category::create($attributes + [
            'name' => "Kategori {$index}",
            'slug' => "kategori-{$index}",
            'description' => 'Kategori uji rating.',
            'status' => 'active',
        ]);
    }

    private function recipe(array $attributes = [], ?Category $category = null, ?User $author = null): Recipe
    {
        $index = ++$this->recipeIndex;

        return Recipe::create($attributes + [
            'slug' => "resep-rating-{$index}",
            'title' => "Resep Rating {$index}",
            'excerpt' => 'Resep untuk menguji rating.',
            'story' => 'Cerita resep yang dipakai untuk pengujian rating.',
            'category_id' => ($category ?? $this->category())->id,
            'author_id' => ($author ?? User::factory()->create())->id,
            'prep_minutes' => 10,
            'cook_minutes' => 15,
            'servings' => 2,
            'difficulty' => 'mudah',
            'status' => 'active',
            'popularity' => 0,
            'published_at' => now(),
        ]);
    }
}
