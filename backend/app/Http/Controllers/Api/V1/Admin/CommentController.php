<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdminApi\AdminCommentIndexRequest;
use App\Http\Requests\AdminApi\UpdateCommentStatusRequest;
use App\Http\Resources\RecipeCommentResource;
use App\Models\RecipeComment;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;

class CommentController extends Controller
{
    public function index(AdminCommentIndexRequest $request): JsonResponse
    {
        $filters = $request->validated();
        $query = RecipeComment::query()->with(['user', 'recipe']);

        if (($search = $filters['q'] ?? '') !== '') {
            $query->where(function (Builder $comments) use ($search): void {
                $comments->where('body', 'like', "%{$search}%")
                    ->orWhereHas('user', fn (Builder $user) => $user->where('name', 'like', "%{$search}%"))
                    ->orWhereHas('recipe', fn (Builder $recipe) => $recipe->where('title', 'like', "%{$search}%"));
            });
        }

        if (($status = $filters['status'] ?? '') !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        $query->orderByDesc('created_at')->orderByDesc('id');
        $result = ApiPagination::paginate(
            $query,
            $request->integer('page', 1),
            $request->integer('perPage', 25),
        );

        return ApiResponse::success(
            RecipeCommentResource::collection($result['items'])->resolve($request),
            $result['meta'],
        );
    }

    public function update(UpdateCommentStatusRequest $request, RecipeComment $comment): JsonResponse
    {
        $comment->status = $request->validated('status');
        $comment->save();
        $comment->load(['user', 'recipe']);

        return ApiResponse::success((new RecipeCommentResource($comment))->resolve($request));
    }

    public function destroy(RecipeComment $comment): JsonResponse
    {
        $comment->delete();

        return ApiResponse::success(null);
    }
}
