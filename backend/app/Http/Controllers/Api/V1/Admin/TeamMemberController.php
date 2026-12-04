<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Actions\Avatars\StoreAvatar;
use App\Enums\AvatarPreset;
use App\Http\Controllers\Controller;
use App\Http\Requests\AdminApi\AdminTeamIndexRequest;
use App\Http\Requests\AdminApi\SaveTeamMemberRequest;
use App\Http\Resources\TeamMemberResource;
use App\Models\TeamMember;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;

class TeamMemberController extends Controller
{
    public function index(AdminTeamIndexRequest $request): JsonResponse
    {
        $filters = $request->validated();
        $query = TeamMember::query();

        if (($search = $filters['q'] ?? '') !== '') {
            $query->where(function (Builder $members) use ($search): void {
                $members->where('name', 'like', "%{$search}%")
                    ->orWhere('role', 'like', "%{$search}%")
                    ->orWhere('bio', 'like', "%{$search}%");
            });
        }

        if (($status = $filters['status'] ?? '') !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        $query->orderBy('position')->orderBy('id');
        $result = ApiPagination::paginate(
            $query,
            $request->integer('page', 1),
            $request->integer('perPage', 25),
        );

        return ApiResponse::success(
            TeamMemberResource::collection($result['items'])->resolve($request),
            $result['meta'],
        );
    }

    public function store(SaveTeamMemberRequest $request, StoreAvatar $storeAvatar): JsonResponse
    {
        $data = $request->validated();
        $position = $data['order'] ?? ((int) TeamMember::query()->max('position') + 1);
        $avatarPath = AvatarPreset::Default->value;

        if ($request->hasFile('avatar')) {
            $avatarPath = $storeAvatar->handle($request->file('avatar'));
        } elseif (isset($data['avatar']) && $data['avatar'] !== '') {
            $avatarPath = $data['avatar'];
        }

        $member = TeamMember::create([
            'name' => $data['name'],
            'role' => $data['role'],
            'bio' => $data['bio'] ?? '',
            'avatar_path' => $avatarPath,
            'status' => $data['status'] ?? 'active',
            'position' => $position,
        ]);

        return ApiResponse::success((new TeamMemberResource($member))->resolve($request), status: 201);
    }

    public function update(SaveTeamMemberRequest $request, TeamMember $member, StoreAvatar $storeAvatar): JsonResponse
    {
        $data = $request->validated();
        $attributes = [];

        foreach (['name', 'role', 'bio', 'status'] as $field) {
            if (array_key_exists($field, $data)) {
                $attributes[$field] = $data[$field];
            }
        }

        if ($request->hasFile('avatar')) {
            $attributes['avatar_path'] = $storeAvatar->handle($request->file('avatar'), $member->avatar_path);
        } elseif (array_key_exists('avatar', $data)) {
            $attributes['avatar_path'] = $data['avatar'] ?? AvatarPreset::Default->value;
        }

        if (array_key_exists('order', $data)) {
            $attributes['position'] = $data['order'];
        }

        $member->fill($attributes)->save();

        return ApiResponse::success((new TeamMemberResource($member->refresh()))->resolve($request));
    }

    public function destroy(TeamMember $member, StoreAvatar $storeAvatar): JsonResponse
    {
        $avatarPath = $member->avatar_path;
        $member->delete();
        $storeAvatar->delete($avatarPath);

        return ApiResponse::success(null);
    }
}
