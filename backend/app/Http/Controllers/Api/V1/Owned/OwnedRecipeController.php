<?php

namespace App\Http\Controllers\Api\V1\Owned;

use App\Actions\Recipes\DeleteRecipe;
use App\Http\Controllers\Controller;
use App\Http\Requests\PublicApi\PublicPaginationRequest;
use App\Http\Resources\RecipeResource;
use App\Models\Recipe;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OwnedRecipeController extends Controller
{
    public function index(PublicPaginationRequest $request): JsonResponse
    {
        $query = Recipe::query()
            ->withRatingAggregates()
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

    public function destroy(Request $request, string $recipe, DeleteRecipe $deleteRecipe): JsonResponse
    {
        $ownedRecipe = Recipe::query()
            ->whereBelongsTo($request->user(), 'author')
            ->whereKey($recipe)
            ->firstOrFail();
        $deleteRecipe->handle($ownedRecipe);

        return ApiResponse::success(null);
    }
}
