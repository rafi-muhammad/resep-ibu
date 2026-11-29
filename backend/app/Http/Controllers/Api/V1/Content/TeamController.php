<?php

namespace App\Http\Controllers\Api\V1\Content;

use App\Http\Controllers\Controller;
use App\Http\Requests\PublicApi\PublicPaginationRequest;
use App\Http\Resources\TeamMemberResource;
use App\Models\TeamMember;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class TeamController extends Controller
{
    public function index(PublicPaginationRequest $request): JsonResponse
    {
        $query = TeamMember::query()
            ->where('status', 'active')
            ->orderBy('position')
            ->orderBy('id');

        $result = ApiPagination::paginate(
            $query,
            $request->integer('page', 1),
            $request->integer('perPage', 12),
        );

        return ApiResponse::success(
            TeamMemberResource::collection($result['items'])->resolve($request),
            $result['meta'],
        );
    }
}
