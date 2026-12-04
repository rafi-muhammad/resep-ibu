<?php

namespace App\Http\Controllers\Api\V1\Content;

use App\Http\Controllers\Controller;
use App\Http\Resources\AboutContentResource;
use App\Models\AboutContent;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AboutController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $content = AboutContent::query()->findOrFail(1);

        return ApiResponse::success((new AboutContentResource($content))->resolve($request));
    }
}
