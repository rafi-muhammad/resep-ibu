<?php

namespace App\Http\Controllers\Api\V1\Catalog;

use App\Http\Controllers\Controller;
use App\Http\Requests\PublicApi\PublicPaginationRequest;
use App\Http\Requests\Recipes\StoreCommentRequest;
use App\Http\Resources\RecipeCommentResource;
use App\Models\Recipe;
use App\Models\RecipeComment;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function index(PublicPaginationRequest $request, string $slug): JsonResponse
    {
        $recipe = $this->activeRecipe($slug);

        $result = ApiPagination::paginate(
            RecipeComment::query()
                ->visible()
                ->where('recipe_id', $recipe->getKey())
                ->with('user')
                ->orderByDesc('created_at')
                ->orderByDesc('id'),
            $request->integer('page', 1),
            min($request->integer('perPage', 5), 50),
        );

        return ApiResponse::success(
            RecipeCommentResource::collection($result['items'])->resolve($request),
            $result['meta'],
        );
    }

    public function store(StoreCommentRequest $request, string $slug): JsonResponse
    {
        $recipe = $this->activeRecipe($slug);

        $comment = RecipeComment::create([
            'recipe_id' => $recipe->getKey(),
            'user_id' => $request->user()->getKey(),
            'body' => trim($request->validated('body')),
            'status' => RecipeComment::STATUS_VISIBLE,
        ]);

        $comment->load('user');

        return ApiResponse::success(
            (new RecipeCommentResource($comment))->resolve($request),
            status: 201,
        );
    }

    public function update(StoreCommentRequest $request, RecipeComment $comment): JsonResponse
    {
        $this->ensureOwner($request, $comment);

        $comment->body = trim($request->validated('body'));
        $comment->save();
        $comment->load('user');

        return ApiResponse::success((new RecipeCommentResource($comment))->resolve($request));
    }

    public function destroy(Request $request, RecipeComment $comment): JsonResponse
    {
        $user = $request->user();

        if ($comment->user_id !== $user->getKey() && $user->role !== 'admin') {
            abort(403, 'Kamu hanya dapat menghapus komentar milikmu sendiri.');
        }

        $comment->delete();

        return ApiResponse::success(null);
    }

    private function activeRecipe(string $slug): Recipe
    {
        return Recipe::query()
            ->where('slug', $slug)
            ->where('status', 'active')
            ->whereHas('category', fn (Builder $category) => $category->where('status', 'active'))
            ->firstOrFail();
    }

    private function ensureOwner(Request $request, RecipeComment $comment): void
    {
        abort_if(
            $comment->user_id !== $request->user()->getKey(),
            403,
            'Kamu hanya dapat mengubah komentar milikmu sendiri.',
        );
    }
}
