<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Actions\Recipes\DeleteRecipe;
use App\Http\Controllers\Controller;
use App\Http\Requests\AdminApi\AdminRecipeIndexRequest;
use App\Http\Requests\AdminApi\ChangeRecipeStatusRequest;
use App\Http\Resources\RecipeResource;
use App\Models\Recipe;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;

class RecipeController extends Controller
{
    public function index(AdminRecipeIndexRequest $request): JsonResponse
    {
        $filters = $request->validated();
        $query = Recipe::query()->with(['ingredientGroups.ingredients', 'steps']);

        if (($search = $filters['q'] ?? '') !== '') {
            $query->where(function (Builder $recipes) use ($search): void {
                $recipes->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%");
            });
        }

        if (($status = $filters['status'] ?? '') !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        if (($category = $filters['category'] ?? '') !== '' && $category !== 'all') {
            $query->whereHas('category', function (Builder $categories) use ($category): void {
                $categories->where(function (Builder $query) use ($category): void {
                    $query->where('slug', $category);

                    if (ctype_digit($category)) {
                        $query->orWhereKey((int) $category);
                    }
                });
            });
        }

        $query->orderByDesc('created_at')->orderByDesc('id');
        $result = ApiPagination::paginate(
            $query,
            $request->integer('page', 1),
            $request->integer('perPage', 25),
        );

        return ApiResponse::success(
            RecipeResource::collection($result['items'])->resolve($request),
            $result['meta'],
        );
    }

    public function updateStatus(ChangeRecipeStatusRequest $request, Recipe $recipe): JsonResponse
    {
        $status = $request->validated('status');

        if ($status === 'active' && $recipe->published_at === null) {
            $recipe->published_at = now();
        }

        $recipe->status = $status;
        $recipe->save();

        $recipe->load(['ingredientGroups.ingredients', 'steps']);

        return ApiResponse::success((new RecipeResource($recipe))->resolve($request));
    }

    public function destroy(Recipe $recipe, DeleteRecipe $deleteRecipe): JsonResponse
    {
        $deleteRecipe->handle($recipe);

        return ApiResponse::success(null);
    }
}
