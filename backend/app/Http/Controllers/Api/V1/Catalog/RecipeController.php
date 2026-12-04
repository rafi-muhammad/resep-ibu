<?php

namespace App\Http\Controllers\Api\V1\Catalog;

use App\Actions\Recipes\CreateRecipe;
use App\Http\Controllers\Controller;
use App\Http\Requests\PublicApi\RecipeIndexRequest;
use App\Http\Requests\Recipes\StoreRecipeRequest;
use App\Http\Resources\RecipeResource;
use App\Models\Recipe;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RecipeController extends Controller
{
    public function store(StoreRecipeRequest $request, CreateRecipe $createRecipe): JsonResponse
    {
        $recipe = $createRecipe->handle(
            $request->user(),
            $request->validated(),
            $request->file('image'),
        );

        return ApiResponse::success((new RecipeResource($recipe))->resolve($request), status: 201);
    }

    public function index(RecipeIndexRequest $request): JsonResponse
    {
        $filters = $request->validated();
        $query = Recipe::query()
            ->withRatingAggregates()
            ->where('status', 'active')
            ->whereHas('category', fn (Builder $categoryQuery) => $categoryQuery->where('status', 'active'))
            ->with(['ingredientGroups.ingredients', 'steps']);

        if (($search = $filters['q'] ?? '') !== '') {
            $query->search($search);
        }

        if (($category = $filters['category'] ?? '') !== '') {
            $query->whereHas('category', function (Builder $categoryQuery) use ($category): void {
                $categoryQuery->where('status', 'active')->where(function (Builder $query) use ($category): void {
                    $query->where('slug', $category);

                    if (ctype_digit($category)) {
                        $query->orWhereKey((int) $category);
                    }
                });
            });
        }

        match ($filters['sort'] ?? 'terbaru') {
            'populer' => $query->orderByDesc('popularity')->orderBy('title')->orderBy('id'),
            'az' => $query->orderBy('title')->orderBy('id'),
            default => $query->orderByRaw('COALESCE(published_at, created_at) DESC')->orderByDesc('id'),
        };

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

    public function show(string $slug, Request $request): JsonResponse
    {
        $recipe = Recipe::query()
            ->withRatingAggregates()
            ->where('slug', $slug)
            ->where('status', 'active')
            ->whereHas('category', fn (Builder $categoryQuery) => $categoryQuery->where('status', 'active'))
            ->with(['ingredientGroups.ingredients', 'steps'])
            ->firstOrFail();

        $recipe->loadViewerRating($request->user()?->getKey());

        return ApiResponse::success((new RecipeResource($recipe))->resolve($request));
    }
}
