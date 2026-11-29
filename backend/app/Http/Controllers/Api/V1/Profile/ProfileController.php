<?php

namespace App\Http\Controllers\Api\V1\Profile;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\ChangePasswordRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class ProfileController extends Controller
{
    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $profile = $request->safe()->only([
            'name',
            'email',
            'bio',
            'avatar',
        ]);
        $user = $request->user();

        if (array_key_exists('avatar', $profile)) {
            $profile['avatar_path'] = $profile['avatar'];
            unset($profile['avatar']);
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
