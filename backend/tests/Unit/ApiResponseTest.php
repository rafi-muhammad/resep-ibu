<?php

namespace Tests\Unit;

use App\Support\ApiResponse;
use Tests\TestCase;

class ApiResponseTest extends TestCase
{
    public function test_success_response_always_includes_data_and_meta(): void
    {
        $response = ApiResponse::success(['status' => 'ok']);

        $this->assertSame(
            '{"data":{"status":"ok"},"meta":{}}',
            $response->getContent(),
        );
    }

    public function test_success_response_preserves_provided_metadata(): void
    {
        $response = ApiResponse::success([], [
            'page' => 1,
            'perPage' => 12,
            'total' => 0,
            'totalPages' => 0,
        ]);

        $this->assertSame(
            '{"data":[],"meta":{"page":1,"perPage":12,"total":0,"totalPages":0}}',
            $response->getContent(),
        );
    }
}
