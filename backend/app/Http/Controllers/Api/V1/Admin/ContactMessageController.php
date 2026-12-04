<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdminApi\AdminMessageIndexRequest;
use App\Http\Requests\AdminApi\UpdateMessageReadRequest;
use App\Http\Resources\ContactMessageResource;
use App\Models\ContactMessage;
use App\Support\ApiPagination;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactMessageController extends Controller
{
    public function index(AdminMessageIndexRequest $request): JsonResponse
    {
        $filters = $request->validated();
        $query = ContactMessage::query();

        match ($filters['read'] ?? 'all') {
            'read' => $query->whereNotNull('read_at'),
            'unread' => $query->whereNull('read_at'),
            default => $query,
        };

        $query->orderByDesc('created_at')->orderByDesc('id');
        $result = ApiPagination::paginate(
            $query,
            $request->integer('page', 1),
            $request->integer('perPage', 25),
        );

        return ApiResponse::success(
            ContactMessageResource::collection($result['items'])->resolve($request),
            $result['meta'],
        );
    }

    public function show(ContactMessage $message, Request $request): JsonResponse
    {
        return ApiResponse::success((new ContactMessageResource($message))->resolve($request));
    }

    public function update(
        UpdateMessageReadRequest $request,
        ContactMessage $message,
    ): JsonResponse {
        $read = $request->boolean('read');
        $message->read_at = $read ? ($message->read_at ?? now()) : null;
        $message->save();

        return ApiResponse::success((new ContactMessageResource($message->refresh()))->resolve($request));
    }

    public function destroy(ContactMessage $message): JsonResponse
    {
        $message->delete();

        return ApiResponse::success(null);
    }
}
