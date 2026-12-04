<?php

namespace App\Actions\Recipes;

use App\Models\Recipe;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class DeleteRecipe
{
    public function handle(Recipe $recipe): void
    {
        $imagePath = $recipe->image_path;

        if ($recipe->delete() === false) {
            throw new RuntimeException('Resep gagal dihapus.');
        }

        if (is_string($imagePath) && dirname($imagePath) === 'recipes') {
            $disk = Storage::disk('public');

            if ($disk->exists($imagePath) && ! $disk->delete($imagePath)) {
                report(new RuntimeException('Gambar resep tidak dapat dihapus setelah resep dihapus.'));
            }
        }
    }
}
