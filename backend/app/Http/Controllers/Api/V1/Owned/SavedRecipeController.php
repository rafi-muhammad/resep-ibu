<?php

namespace App\Http\Controllers\Api\V1\Owned;

use App\Http\Controllers\Controller;
use App\Http\Requests\PublicApi\PublicPaginationRequest;
use App\Http\Resources\RecipeResource;
use App\Models\Recipe;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SavedRecipeController extends Controller
{
    public function index(PublicPaginationRequest $request): JsonResponse
    {
        $query = Recipe::query()
            ->withRatingAggregates()
            ->whereHas('savedBy', fn (Builder $users) => $users->whereKey($request->user()->getKey()))
            ->with(['ingredientGroups.ingredients', 'steps'])
            ->orderBy('recipes.id');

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

    public function store(Request $request, Recipe $recipe): JsonResponse
    {
        abort_unless(
            $recipe->status === 'active'
            && $recipe->category()->where('status', 'active')->exists(),
            404,
        );

        $request->user()->savedRecipes()->syncWithoutDetaching([$recipe->getKey()]);

        return ApiResponse::success(null);
    }

    public function destroy(Request $request, Recipe $recipe): JsonResponse
    {
        $request->user()->savedRecipes()->detach($recipe->getKey());

        return ApiResponse::success(null);
    }
}
