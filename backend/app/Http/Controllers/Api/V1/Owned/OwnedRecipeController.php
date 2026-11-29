<?php

namespace App\Http\Controllers\Api\V1\Owned;

use App\Http\Controllers\Controller;
use App\Http\Requests\PublicApi\PublicPaginationRequest;
use App\Http\Resources\RecipeResource;
use App\Models\Recipe;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class OwnedRecipeController extends Controller
{
    public function index(PublicPaginationRequest $request): JsonResponse
    {
        $query = Recipe::query()
            ->whereBelongsTo($request->user(), 'author')
            ->with(['ingredientGroups.ingredients', 'steps'])
            ->orderByRaw('COALESCE(published_at, created_at) DESC')
            ->orderByDesc('id');

        $result = ApiPagination::paginate(
            $query,
            $request->integer('page', 1),
            $request->integer('perPage', 12),
        );

        return ApiResponse::success(
            RecipeResource::collection($result['items'])->resolve($request),
            $result['meta'],
        );
    }

    public function destroy(Request $request, string $recipe): JsonResponse
    {
        $ownedRecipe = Recipe::query()
            ->whereBelongsTo($request->user(), 'author')
            ->whereKey($recipe)
            ->firstOrFail();
        $imagePath = $ownedRecipe->image_path;

        $ownedRecipe->delete();

        if (is_string($imagePath) && dirname($imagePath) === 'recipes') {
            $disk = Storage::disk('public');

            if ($disk->exists($imagePath) && ! $disk->delete($imagePath)) {
                report(new RuntimeException('Gambar resep tidak dapat dihapus setelah resep dihapus.'));
            }
        }

        return ApiResponse::success(null);
    }
}
