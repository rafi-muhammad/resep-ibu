<?php

namespace Tests\Feature;

use Tests\TestCase;

class SanctumCsrfTest extends TestCase
{
    public function test_sanctum_csrf_cookie_endpoint_is_available_outside_the_api_version_prefix(): void
    {
        $this->get('/sanctum/csrf-cookie')
            ->assertNoContent()
            ->assertCookie('XSRF-TOKEN');
    }
}
