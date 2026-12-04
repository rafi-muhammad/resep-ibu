<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create($request->safe()->only([
            'name',
            'email',
            'password',
        ]));

        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return ApiResponse::success(
            (new UserResource($user))->resolve($request),
            status: 201,
        );
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();
        $user = User::query()->where('email', $credentials['email'])->first();

        if (
            ! $user
            || $user->status !== 'active'
            || ! Hash::check($credentials['password'], $user->password)
        ) {
            return ApiResponse::error(
                'Email atau kata sandi salah.',
                ['email' => ['Email atau kata sandi salah.']],
                401,
            );
        }

        RateLimiter::clear($this->loginRateLimitKey($request));
        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return ApiResponse::success((new UserResource($user))->resolve($request));
    }

    public function me(Request $request): JsonResponse
    {
        return ApiResponse::success(
            (new UserResource($request->user()))->resolve($request),
        );
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return ApiResponse::success(null);
    }

    private function loginRateLimitKey(Request $request): string
    {
        $email = $request->input('email');
        $email = is_string($email) ? mb_strtolower(trim($email)) : '';

        return Str::transliterate(mb_strtolower($email.'|'.$request->ip()));
    }
}
