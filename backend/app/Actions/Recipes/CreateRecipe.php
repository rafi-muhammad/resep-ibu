<?php

namespace App\Actions\Recipes;

use App\Models\Recipe;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class CreateRecipe
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function handle(User $author, array $data, ?UploadedFile $image): Recipe
    {
        $imagePath = $image?->store('recipes', 'public');

        if ($image !== null && ! is_string($imagePath)) {
            throw new RuntimeException('Gambar resep gagal disimpan.');
        }

        try {
            return DB::transaction(function () use ($author, $data, $imagePath): Recipe {
                $recipe = Recipe::create([
                    'slug' => $this->uniqueSlug($data['title']),
                    'title' => $data['title'],
                    'excerpt' => $data['excerpt'],
                    'story' => $data['story'] ?? null,
                    'category_id' => $data['categoryId'],
                    'author_id' => $author->id,
                    'image_path' => $imagePath,
                    'prep_minutes' => (int) $data['prepMinutes'],
                    'cook_minutes' => (int) $data['cookMinutes'],
                    'servings' => (int) $data['servings'],
                    'difficulty' => $data['difficulty'],
                    'status' => 'active',
                    'popularity' => 0,
                    'published_at' => now(),
                ]);

                foreach (array_values($data['ingredients']) as $groupIndex => $groupData) {
                    $group = $recipe->ingredientGroups()->create([
                        'title' => $groupData['title'] ?? null,
                        'position' => $groupIndex + 1,
                    ]);

                    foreach (array_values($groupData['items']) as $itemIndex => $item) {
                        $group->ingredients()->create([
                            'item' => $item,
                            'position' => $itemIndex + 1,
                        ]);
                    }
                }

                foreach (array_values($data['steps']) as $stepIndex => $step) {
                    $recipe->steps()->create([
                        'body' => $step,
                        'position' => $stepIndex + 1,
                    ]);
                }

                return $recipe->load(['ingredientGroups.ingredients', 'steps']);
            });
        } catch (Throwable $exception) {
            if (is_string($imagePath) && ! Storage::disk('public')->delete($imagePath)) {
                report(new RuntimeException('Gambar resep gagal dibersihkan setelah penyimpanan dibatalkan.'));
            }

            throw $exception;
        }
    }

    private function uniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'resep';
        $slug = $base;
        $suffix = 2;

        while (Recipe::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }
}
