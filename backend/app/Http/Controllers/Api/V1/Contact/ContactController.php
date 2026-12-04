<?php

namespace App\Http\Controllers\Api\V1\Contact;

use App\Http\Controllers\Controller;
use App\Http\Requests\PublicApi\StoreContactMessageRequest;
use App\Http\Resources\ContactMessageResource;
use App\Models\ContactMessage;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class ContactController extends Controller
{
    public function store(StoreContactMessageRequest $request): JsonResponse
    {
        $message = ContactMessage::create($request->safe()->only([
            'name',
            'email',
            'topic',
            'subject',
            'message',
        ]));

        return ApiResponse::success(
            (new ContactMessageResource($message))->resolve($request),
            status: 201,
        );
    }
}
