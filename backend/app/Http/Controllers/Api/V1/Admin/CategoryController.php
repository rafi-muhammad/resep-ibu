<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdminApi\AdminCategoryIndexRequest;
use App\Http\Requests\AdminApi\SaveCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index(AdminCategoryIndexRequest $request): JsonResponse
    {
        $filters = $request->validated();
        $query = $this->categoryQuery()->orderByDesc('created_at')->orderByDesc('id');

        if (($search = $filters['q'] ?? '') !== '') {
            $query->where(function (Builder $categories) use ($search): void {
                $categories->where('name', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if (($status = $filters['status'] ?? '') !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        $result = ApiPagination::paginate(
            $query,
            $request->integer('page', 1),
            $request->integer('perPage', 25),
        );

        return ApiResponse::success(
            CategoryResource::collection($result['items'])->resolve($request),
            $result['meta'],
        );
    }

    public function show(Category $category, Request $request): JsonResponse
    {
        $category = $this->categoryQuery()->whereKey($category->getKey())->firstOrFail();

        return ApiResponse::success((new CategoryResource($category))->resolve($request));
    }

    public function store(SaveCategoryRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($this->nameExists($data['name'])) {
            return $this->nameConflict();
        }

        $category = new Category([
            'name' => $data['name'],
            'slug' => $this->uniqueSlug($data['name']),
            'description' => $data['description'],
            'status' => $data['status'] ?? 'active',
        ]);

        try {
            $category->save();
        } catch (QueryException $exception) {
            if (($exception->errorInfo[1] ?? null) === 1062) {
                return $this->nameConflict();
            }

            throw $exception;
        }

        $category = $this->categoryQuery()->whereKey($category->getKey())->firstOrFail();

        return ApiResponse::success((new CategoryResource($category))->resolve($request), status: 201);
    }

    public function update(SaveCategoryRequest $request, Category $category): JsonResponse
    {
        $data = $request->validated();

        if (isset($data['name']) && $this->nameExists($data['name'], (int) $category->getKey())) {
            return $this->nameConflict();
        }

        if (isset($data['name'])) {
            $category->name = $data['name'];
        }

        if (isset($data['description'])) {
            $category->description = $data['description'];
        }

        if (isset($data['status'])) {
            $category->status = $data['status'];
        }

        try {
            $category->save();
        } catch (QueryException $exception) {
            if (($exception->errorInfo[1] ?? null) === 1062) {
                return $this->nameConflict();
            }

            throw $exception;
        }

        $category = $this->categoryQuery()->whereKey($category->getKey())->firstOrFail();

        return ApiResponse::success((new CategoryResource($category))->resolve($request));
    }

    public function destroy(Category $category): JsonResponse
    {
        if ($category->recipes()->exists()) {
            return ApiResponse::error(
                'Kategori masih dipakai resep dan tidak dapat dihapus.',
                ['category' => ['Kategori masih dipakai resep dan tidak dapat dihapus.']],
                409,
            );
        }

        try {
            $category->delete();
        } catch (QueryException $exception) {
            if (($exception->errorInfo[1] ?? null) === 1451) {
                return ApiResponse::error(
                    'Kategori masih dipakai resep dan tidak dapat dihapus.',
                    ['category' => ['Kategori masih dipakai resep dan tidak dapat dihapus.']],
                    409,
                );
            }

            throw $exception;
        }

        return ApiResponse::success(null);
    }

    private function categoryQuery(): Builder
    {
        return Category::query()->withCount([
            'recipes as recipe_count' => fn (Builder $recipes) => $recipes->where('status', 'active'),
        ]);
    }

    private function nameExists(string $name, ?int $ignoreId = null): bool
    {
        return Category::query()
            ->whereRaw('LOWER(name) = ?', [Str::lower($name)])
            ->when($ignoreId !== null, fn (Builder $query) => $query->where('id', '<>', $ignoreId))
            ->exists();
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'kategori';
        $slug = $base;
        $suffix = 2;

        while (Category::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }

    private function nameConflict(): JsonResponse
    {
        return ApiResponse::error(
            'Nama atau slug kategori sudah dipakai.',
            ['name' => ['Nama atau slug kategori sudah dipakai.']],
            409,
        );
    }
}
