<?php

namespace App\Http\Controllers\Api\V1\Catalog;

use App\Http\Controllers\Controller;
use App\Http\Resources\AuthorResource;
use App\Models\User;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthorController extends Controller
{
    public function show(string $id, Request $request): JsonResponse
    {
        $author = User::query()
            ->whereKey($id)
            ->whereHas('recipes', function (Builder $recipes): void {
                $recipes->where('status', 'active')
                    ->whereHas('category', fn (Builder $category) => $category->where('status', 'active'));
            })
            ->firstOrFail();

        return ApiResponse::success((new AuthorResource($author))->resolve($request));
    }
}
