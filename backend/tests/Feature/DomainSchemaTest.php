<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Recipe;
use App\Models\RecipeIngredient;
use App\Models\RecipeIngredientGroup;
use App\Models\RecipeStep;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DomainSchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_domain_relationships_and_user_defaults_are_persisted(): void
    {
        $author = User::factory()->create();
        $category = Category::create([
            'name' => 'Sayur',
            'slug' => 'sayur',
            'description' => 'Resep sayuran rumahan',
        ]);
        $recipe = Recipe::create([
            'slug' => 'sayur-tumis',
            'title' => 'Sayur Tumis',
            'excerpt' => 'Sayuran praktis untuk makan siang.',
            'category_id' => $category->id,
            'author_id' => $author->id,
            'prep_minutes' => 10,
            'cook_minutes' => 15,
            'servings' => 2,
            'difficulty' => 'mudah',
        ]);
        $group = $recipe->ingredientGroups()->create([
            'title' => null,
            'position' => 1,
        ]);
        $group->ingredients()->create([
            'item' => '1 ikat kangkung',
            'position' => 1,
        ]);
        $recipe->steps()->create([
            'body' => 'Cuci dan potong kangkung.',
            'position' => 1,
        ]);
        $author->savedRecipes()->attach($recipe->id);

        $this->assertSame('user', $author->fresh()->role);
        $this->assertSame('active', $author->fresh()->status);
        $this->assertTrue($recipe->fresh()->category->is($category));
        $this->assertTrue($recipe->fresh()->author->is($author));
        $this->assertSame('1 ikat kangkung', $recipe->fresh()->ingredientGroups->first()->ingredients->first()->item);
        $this->assertSame('Cuci dan potong kangkung.', $recipe->fresh()->steps->first()->body);
        $this->assertTrue($author->fresh()->savedRecipes->contains($recipe));
    }

    public function test_category_delete_is_restricted_while_recipes_reference_it(): void
    {
        $author = User::factory()->create();
        $category = Category::create([
            'name' => 'Lauk',
            'slug' => 'lauk',
            'description' => 'Resep lauk rumahan',
        ]);
        Recipe::create([
            'slug' => 'tempe-goreng',
            'title' => 'Tempe Goreng',
            'excerpt' => 'Tempe goreng gurih dan renyah.',
            'category_id' => $category->id,
            'author_id' => $author->id,
            'prep_minutes' => 5,
            'cook_minutes' => 10,
            'servings' => 2,
            'difficulty' => 'mudah',
            'status' => 'draft',
        ]);

        $this->expectException(QueryException::class);

        $category->delete();
    }

    public function test_deleting_a_recipe_cascades_its_nested_data_and_saved_relation(): void
    {
        $author = User::factory()->create();
        $saver = User::factory()->create();
        $category = Category::create([
            'name' => 'Camilan',
            'slug' => 'camilan',
            'description' => 'Camilan rumahan',
        ]);
        $recipe = Recipe::create([
            'slug' => 'pisang-goreng',
            'title' => 'Pisang Goreng',
            'excerpt' => 'Pisang goreng sederhana.',
            'category_id' => $category->id,
            'author_id' => $author->id,
            'prep_minutes' => 5,
            'cook_minutes' => 10,
            'servings' => 2,
            'difficulty' => 'mudah',
        ]);
        $group = RecipeIngredientGroup::create([
            'recipe_id' => $recipe->id,
            'position' => 1,
        ]);
        $ingredient = RecipeIngredient::create([
            'ingredient_group_id' => $group->id,
            'item' => '2 buah pisang',
            'position' => 1,
        ]);
        $step = RecipeStep::create([
            'recipe_id' => $recipe->id,
            'body' => 'Goreng pisang hingga matang.',
            'position' => 1,
        ]);
        $saver->savedRecipes()->attach($recipe->id);

        $recipe->delete();

        $this->assertDatabaseMissing('recipe_ingredient_groups', ['id' => $group->id]);
        $this->assertDatabaseMissing('recipe_ingredients', ['id' => $ingredient->id]);
        $this->assertDatabaseMissing('recipe_steps', ['id' => $step->id]);
        $this->assertDatabaseMissing('saved_recipes', ['recipe_id' => $recipe->id]);
    }
}
