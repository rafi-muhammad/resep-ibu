<?php

namespace App\Http\Controllers\Api\V1\Catalog;

use App\Http\Controllers\Controller;
use App\Http\Requests\Recipes\StoreRatingRequest;
use App\Http\Resources\RecipeResource;
use App\Models\Rating;
use App\Models\Recipe;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RatingController extends Controller
{
    /**
     * Menyimpan atau memperbarui penilaian pengguna untuk sebuah resep.
     * Satu pengguna hanya punya satu penilaian per resep.
     */
    public function store(StoreRatingRequest $request, string $slug): JsonResponse
    {
        $recipe = Recipe::query()
            ->where('slug', $slug)
            ->where('status', 'active')
            ->whereHas('category', fn (Builder $categoryQuery) => $categoryQuery->where('status', 'active'))
            ->firstOrFail();

        $user = $request->user();

        abort_if(
            $recipe->author_id === $user->getKey(),
            403,
            'Kamu tidak dapat menilai resep milikmu sendiri.',
        );

        $rating = Rating::updateOrCreate(
            [
                'recipe_id' => $recipe->getKey(),
                'user_id' => $user->getKey(),
            ],
            ['score' => $request->integer('score')],
        );

        $recipe->load(['ingredientGroups.ingredients', 'steps'])->loadRatingAggregates();
        $recipe->loadViewerRating($user->getKey());

        return ApiResponse::success(
            (new RecipeResource($recipe))->resolve($request),
            status: $rating->wasRecentlyCreated ? 201 : 200,
        );
    }

    /**
     * Menghapus penilaian pengguna untuk sebuah resep.
     */
    public function destroy(Request $request, string $slug): JsonResponse
    {
        $recipe = Recipe::query()->where('slug', $slug)->firstOrFail();

        Rating::query()
            ->where('recipe_id', $recipe->getKey())
            ->where('user_id', $request->user()->getKey())
            ->delete();

        $recipe->loadRatingAggregates();
        $recipe->loadViewerRating($request->user()->getKey());

        return ApiResponse::success(
            (new RecipeResource($recipe))->resolve($request),
        );
    }
}
