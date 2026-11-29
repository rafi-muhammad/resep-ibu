<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdminApi\AdminUserIndexRequest;
use App\Http\Requests\AdminApi\ChangeUserStatusRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;

class UserController extends Controller
{
    public function index(AdminUserIndexRequest $request): JsonResponse
    {
        $filters = $request->validated();
        $query = User::query();

        if (($search = $filters['q'] ?? '') !== '') {
            $query->where(function (Builder $users) use ($search): void {
                $users->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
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
            UserResource::collection($result['items'])->resolve($request),
            $result['meta'],
        );
    }

    public function updateStatus(
        ChangeUserStatusRequest $request,
        User $user,
    ): JsonResponse {
        $user->forceFill(['status' => $request->validated('status')])->save();

        return ApiResponse::success((new UserResource($user->refresh()))->resolve($request));
    }
}
