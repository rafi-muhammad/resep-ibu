<?php

namespace App\Http\Controllers\Api\V1\Catalog;

use App\Http\Controllers\Controller;
use App\Http\Requests\PublicApi\PublicPaginationRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(PublicPaginationRequest $request): JsonResponse
    {
        $query = Category::query()
            ->where('status', 'active')
            ->withCount([
                'recipes as recipe_count' => fn (Builder $recipes) => $recipes->where('status', 'active'),
            ])
            ->orderBy('name')
            ->orderBy('id');

        $result = ApiPagination::paginate(
            $query,
            $request->integer('page', 1),
            $request->integer('perPage', 12),
        );

        return ApiResponse::success(
            CategoryResource::collection($result['items'])->resolve($request),
            $result['meta'],
        );
    }

    public function show(string $slug, Request $request): JsonResponse
    {
        $category = Category::query()
            ->where('slug', $slug)
            ->where('status', 'active')
            ->withCount([
                'recipes as recipe_count' => fn (Builder $recipes) => $recipes->where('status', 'active'),
            ])
            ->firstOrFail();

        return ApiResponse::success((new CategoryResource($category))->resolve($request));
    }
}
