<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdminApi\SaveAboutContentRequest;
use App\Http\Resources\AboutContentResource;
use App\Models\AboutContent;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AboutContentController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $content = AboutContent::query()->findOrFail(1);

        return ApiResponse::success((new AboutContentResource($content))->resolve($request));
    }

    public function update(SaveAboutContentRequest $request): JsonResponse
    {
        $content = AboutContent::query()->updateOrCreate(
            ['id' => 1],
            $request->validated(),
        );

        return ApiResponse::success((new AboutContentResource($content))->resolve($request));
    }
}
