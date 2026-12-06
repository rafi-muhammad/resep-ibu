<?php

namespace App\Support;

use Illuminate\Http\JsonResponse;

final class ApiResponse
{
    /**
     * Membentuk response sukses dengan envelope `{ data, meta }`.
     * `meta` selalu objek agar klien dapat mengasumsikan bentuk yang stabil.
     *
     * @param  array<string, mixed>  $meta
     */
    public static function success(mixed $data, array $meta = [], int $status = 200): JsonResponse
    {
        return response()->json([
            'data' => $data,
            'meta' => (object) $meta,
        ], $status);
    }

    /**
     * Membentuk response error dengan `message` dan `errors` yang dipetakan per field.
     *
     * @param  array<string, array<int, string>>  $errors
     */
    public static function error(string $message, array $errors = [], int $status = 400): JsonResponse
    {
        return response()->json([
            'message' => $message,
            'errors' => (object) $errors,
        ], $status);
    }
}
