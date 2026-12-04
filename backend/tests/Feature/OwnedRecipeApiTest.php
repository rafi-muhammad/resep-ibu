<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Recipe;
use App\Models\RecipeIngredient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Tests\TestCase;

class OwnedRecipeApiTest extends TestCase
{
    use RefreshDatabase;

    private int $recipeIndex = 0;

    public function test_create_recipe_uses_session_owner_and_server_selected_active_status(): void
    {
        $category = $this->category();
        $owner = User::factory()->create();
        $forgedAuthor = User::factory()->create();
        $payload = $this->recipePayload($category->id) + [
            'authorId' => (string) $forgedAuthor->id,
            'status' => 'draft',
        ];

        $response = $this->actingAs($owner)
            ->postJson('/api/v1/recipes', $payload)
            ->assertCreated()
            ->assertJsonPath('data.authorId', (string) $owner->id)
            ->assertJsonPath('data.categoryId', (string) $category->id)
            ->assertJsonPath('data.status', 'active')
            ->assertJsonPath('data.story', 'Cerita resep uji coba yang cukup panjang.')
            ->assertJsonPath('data.steps.0', 'Cuci bahan.')
            ->assertJsonPath('data.ingredients.0.title', 'Bahan utama');

        $recipe = Recipe::query()->where('title', 'Resep Uji Coba')->firstOrFail();
        $this->assertSame('resep-uji-coba', $recipe->slug);
        $this->assertSame('active', $recipe->status);
        $this->assertSame($owner->id, $recipe->author_id);
        $this->assertSame('Cerita resep uji coba yang cukup panjang.', $recipe->story);
        $this->assertNotNull($recipe->published_at);
        $this->assertSame(0, $recipe->popularity);
        $this->assertSame(3, $recipe->ingredientGroups()->withCount('ingredients')->firstOrFail()->ingredients_count);
        $this->assertSame(2, $recipe->steps()->count());
        $this->assertSame("/media/recipes/{$recipe->slug}.webp", $response->json('data.image'));

        $secondResponse = $this->actingAs($owner)
            ->postJson('/api/v1/recipes', $this->recipePayload($category->id))
            ->assertCreated();
        $this->assertSame('resep-uji-coba-2', $secondResponse->json('data.slug'));
    }

    public function test_recipe_upload_is_validated_stored_and_returned_as_a_public_url(): void
    {
        Storage::fake('public');

        $owner = User::factory()->create();
        $category = $this->category();
        $response = $this->actingAs($owner)
            ->post('/api/v1/recipes', $this->recipePayload($category->id) + [
                'image' => $this->pngUpload(),
            ], ['Accept' => 'application/json'])
            ->assertCreated();

        $recipe = Recipe::query()->where('title', 'Resep Uji Coba')->firstOrFail();
        $this->assertStringStartsWith('recipes/', $recipe->image_path);
        Storage::disk('public')->assertExists($recipe->image_path);
        $this->assertSame(
            Storage::disk('public')->url($recipe->image_path),
            $response->json('data.image'),
        );
        $this->assertStringNotContainsString('data:image', $response->json('data.image'));
    }

    public function test_create_recipe_rejects_invalid_story_category_children_and_image(): void
    {
        $owner = User::factory()->create();
        $inactiveCategory = $this->category('inactive');
        $payload = $this->recipePayload($inactiveCategory->id);
        $payload['story'] = 'Cerita pendek';
        $payload['steps'] = ['Cuci bahan.'];
        $payload['image'] = 'data:image/png;base64,ZmFrZQ==';

        $this->actingAs($owner)
            ->postJson('/api/v1/recipes', $payload)
            ->assertUnprocessable()
            ->assertJsonStructure([
                'message',
                'errors' => ['story', 'categoryId', 'steps', 'image'],
            ]);

        $insufficientIngredients = $this->recipePayload($this->category()->id);
        $insufficientIngredients['ingredients'][0]['items'] = ['Ayam', 'Garam'];
        $this->actingAs($owner)
            ->postJson('/api/v1/recipes', $insufficientIngredients)
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['ingredients']]);

        $zeroTimeRecipe = $this->recipePayload($this->category()->id);
        $zeroTimeRecipe['prepMinutes'] = 0;
        $zeroTimeRecipe['cookMinutes'] = 0;
        $this->actingAs($owner)
            ->postJson('/api/v1/recipes', $zeroTimeRecipe)
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['prepMinutes']]);

        $this->actingAs($owner)
            ->post('/api/v1/recipes', $this->recipePayload($this->category()->id) + [
                'image' => $this->pngUpload('dish.gif'),
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['image']]);

        $oversizedPng = UploadedFile::fake()->createWithContent(
            'large.png',
            $this->pngBytes().str_repeat("\0", 5 * 1024 * 1024),
        );
        $this->actingAs($owner)
            ->post('/api/v1/recipes', $this->recipePayload($this->category()->id) + [
                'image' => $oversizedPng,
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['image']]);
    }

    public function test_create_recipe_requires_an_active_session_and_category(): void
    {
        $this->postJson('/api/v1/recipes', $this->recipePayload(1))->assertUnauthorized();

        $owner = User::factory()->create();
        $inactiveCategory = $this->category('inactive');

        $this->actingAs($owner)
            ->postJson('/api/v1/recipes', $this->recipePayload($inactiveCategory->id))
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['categoryId']]);
    }

    public function test_owner_recipe_list_includes_all_statuses_but_never_another_users_recipes(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $category = $this->category();
        $active = $this->recipe($owner, $category, ['title' => 'Resep Aktif']);
        $inactive = $this->recipe($owner, $category, [
            'title' => 'Resep Nonaktif',
            'status' => 'inactive',
        ]);
        $this->recipe($otherUser, $category, ['title' => 'Resep Pengguna Lain']);

        $response = $this->actingAs($owner)
            ->getJson('/api/v1/me/recipes?perPage=100')
            ->assertOk()
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('meta.page', 1);
        $this->assertEqualsCanonicalizing(
            [(string) $active->id, (string) $inactive->id],
            array_column($response->json('data'), 'id'),
        );
        $this->assertSame(
            'inactive',
            collect($response->json('data'))->firstWhere('id', (string) $inactive->id)['status'],
        );

        $this->actingAs($otherUser)
            ->getJson('/api/v1/me/recipes')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', (string) Recipe::query()->where('title', 'Resep Pengguna Lain')->value('id'));

        $this->assertNotSame((string) $active->id, (string) $inactive->id);
    }

    public function test_owner_can_delete_only_their_own_recipe_and_pivot_rows_cascade(): void
    {
        Storage::fake('public');

        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $category = $this->category();
        $imagePath = 'recipes/owned-recipe.png';
        Storage::disk('public')->put($imagePath, 'owned recipe image');
        $ownedRecipe = $this->recipe($owner, $category, ['image_path' => $imagePath]);
        $otherRecipe = $this->recipe($otherUser, $category);
        $owner->savedRecipes()->syncWithoutDetaching([$ownedRecipe->id]);

        $this->actingAs($owner)
            ->deleteJson("/api/v1/me/recipes/{$otherRecipe->id}")
            ->assertNotFound();

        $this->actingAs($owner)
            ->deleteJson("/api/v1/me/recipes/{$ownedRecipe->id}")
            ->assertOk()
            ->assertJsonPath('data', null);

        $this->assertDatabaseMissing('recipes', ['id' => $ownedRecipe->id]);
        $this->assertDatabaseMissing('saved_recipes', [
            'user_id' => $owner->id,
            'recipe_id' => $ownedRecipe->id,
        ]);
        $this->assertDatabaseHas('recipes', ['id' => $otherRecipe->id]);
        Storage::disk('public')->assertMissing($imagePath);
    }

    public function test_saved_recipes_are_private_idempotent_and_removable_after_deactivation(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $category = $this->category();
        $recipe = $this->recipe($owner, $category);

        $this->actingAs($owner)
            ->postJson("/api/v1/me/saved/{$recipe->id}")
            ->assertOk();
        $this->actingAs($owner)
            ->postJson("/api/v1/me/saved/{$recipe->id}")
            ->assertOk();
        $this->assertDatabaseCount('saved_recipes', 1);

        $this->actingAs($owner)
            ->getJson('/api/v1/me/saved')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', (string) $recipe->id);
        $this->actingAs($otherUser)
            ->getJson('/api/v1/me/saved')
            ->assertOk()
            ->assertJsonPath('meta.total', 0);

        $recipe->forceFill(['status' => 'inactive'])->save();
        $category->forceFill(['status' => 'inactive'])->save();

        $this->actingAs($owner)
            ->getJson('/api/v1/me/saved')
            ->assertOk()
            ->assertJsonPath('data.0.status', 'inactive');
        $this->actingAs($owner)
            ->postJson("/api/v1/me/saved/{$recipe->id}")
            ->assertNotFound();
        $this->actingAs($owner)
            ->deleteJson("/api/v1/me/saved/{$recipe->id}")
            ->assertOk();
        $this->actingAs($owner)
            ->deleteJson("/api/v1/me/saved/{$recipe->id}")
            ->assertOk();

        $this->assertDatabaseMissing('saved_recipes', [
            'user_id' => $owner->id,
            'recipe_id' => $recipe->id,
        ]);
    }

    public function test_recipe_and_child_records_roll_back_when_a_child_insert_fails(): void
    {
        Storage::fake('public');

        $owner = User::factory()->create();
        $category = $this->category();
        Event::listen('eloquent.creating: '.RecipeIngredient::class, function (): void {
            throw new RuntimeException('Child insert failed.');
        });

        $response = $this->actingAs($owner)
            ->post('/api/v1/recipes', $this->recipePayload($category->id) + [
                'image' => $this->pngUpload(),
            ], ['Accept' => 'application/json']);
        $this->assertSame(500, $response->status());

        $this->assertDatabaseMissing('recipes', ['title' => 'Resep Uji Coba']);
        $this->assertDatabaseCount('recipe_ingredient_groups', 0);
        $this->assertDatabaseCount('recipe_ingredients', 0);
        $this->assertDatabaseCount('recipe_steps', 0);
        $this->assertSame([], Storage::disk('public')->allFiles('recipes'));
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
            'slug' => 'resep-'.$index,
            'title' => 'Resep '.$index,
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

    /**
     * @return array<string, mixed>
     */
    private function recipePayload(int $categoryId): array
    {
        return [
            'title' => 'Resep Uji Coba',
            'excerpt' => 'Ringkasan resep yang memenuhi batas.',
            'story' => 'Cerita resep uji coba yang cukup panjang.',
            'categoryId' => (string) $categoryId,
            'prepMinutes' => 10,
            'cookMinutes' => 20,
            'servings' => 4,
            'difficulty' => 'mudah',
            'ingredients' => [
                ['title' => 'Bahan utama', 'items' => ['Ayam', 'Bawang', 'Garam']],
            ],
            'steps' => ['Cuci bahan.', 'Masak sampai matang.'],
        ];
    }

    private function pngUpload(string $name = 'masakan.png'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, $this->pngBytes());
    }

    private function pngBytes(): string
    {
        return base64_decode(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC',
            true,
        ) ?: throw new RuntimeException('PNG fixture could not be decoded.');
    }
}
