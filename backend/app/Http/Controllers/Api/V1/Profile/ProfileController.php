<?php

namespace App\Http\Controllers\Api\V1\Profile;

use App\Actions\Avatars\StoreAvatar;
use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\ChangePasswordRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class ProfileController extends Controller
{
    public function update(UpdateProfileRequest $request, StoreAvatar $storeAvatar): JsonResponse
    {
        $profile = $request->safe()->only([
            'name',
            'email',
            'bio',
        ]);
        $user = $request->user();

        if ($request->hasFile('avatar')) {
            $profile['avatar_path'] = $storeAvatar->handle($request->file('avatar'), $user->avatar_path);
        } elseif ($request->filled('avatar')) {
            $profile['avatar_path'] = (string) $request->input('avatar');
        }

        $user->fill($profile)->save();

        return ApiResponse::success((new UserResource($user->refresh()))->resolve($request));
    }

    public function changePassword(ChangePasswordRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        if (! Hash::check($validated['currentPassword'], $user->password)) {
            return ApiResponse::error(
                'Kata sandi saat ini salah.',
                ['currentPassword' => ['Kata sandi saat ini salah.']],
                422,
            );
        }

        $user->forceFill(['password' => $validated['newPassword']])->save();
        $request->session()->regenerate();

        return ApiResponse::success(null);
    }
}
