<?php

use App\Support\ApiResponse;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        apiPrefix: 'api/v1',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi();
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $isApi = fn (Request $request) => $request->is('api/*') || $request->expectsJson();

        $exceptions->shouldRenderJsonWhen($isApi);

        $exceptions->render(function (ValidationException $exception, Request $request) use ($isApi) {
            if (! $isApi($request)) {
                return null;
            }

            $message = $exception->getMessage();

            return ApiResponse::error(
                $message !== '' ? $message : 'Data yang dikirim tidak valid.',
                $exception->errors(),
                422,
            );
        });

        $exceptions->render(function (AuthenticationException $exception, Request $request) use ($isApi) {
            if (! $isApi($request)) {
                return null;
            }

            return ApiResponse::error(
                'Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.',
                status: 401,
            );
        });

        $exceptions->render(function (HttpExceptionInterface $exception, Request $request) use ($isApi) {
            if (! $isApi($request)) {
                return null;
            }

            $status = $exception->getStatusCode();
            $message = match ($status) {
                401 => 'Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.',
                403 => $exception->getMessage() !== '' ? $exception->getMessage() : 'Akses ditolak.',
                404 => 'Data yang diminta tidak ditemukan.',
                405 => 'Metode HTTP tidak didukung untuk endpoint ini.',
                419 => 'Sesi CSRF kedaluwarsa atau tidak valid. Muat ulang cookie CSRF lalu coba lagi.',
                429 => 'Terlalu banyak permintaan. Coba lagi nanti.',
                503 => 'Layanan sedang tidak tersedia. Coba beberapa saat lagi.',
                default => $exception->getMessage() !== '' ? $exception->getMessage() : 'Permintaan gagal diproses.',
            };

            return ApiResponse::error($message, status: $status)
                ->withHeaders($exception->getHeaders());
        });

        $exceptions->render(function (Throwable $exception, Request $request) use ($isApi) {
            if (! $isApi($request)) {
                return null;
            }

            report($exception);

            return ApiResponse::error(
                'Terjadi kesalahan pada server. Coba lagi beberapa saat lagi.',
                status: 500,
            );
        });
    })->create();
