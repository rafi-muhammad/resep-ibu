<?php

namespace Tests\Feature;

use App\Enums\AvatarPreset;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['sanctum.stateful' => ['localhost:5173']]);
    }

    public function test_registration_creates_a_user_and_starts_a_session(): void
    {
        $this->spa()->postJson('/api/v1/auth/register', [
            'name' => '  Test User  ',
            'email' => '  USER@example.com ',
            'password' => 'secret123',
            'role' => 'admin',
            'status' => 'inactive',
        ])->assertCreated()
            ->assertJsonPath('data.name', 'Test User')
            ->assertJsonPath('data.email', 'user@example.com')
            ->assertJsonPath('data.role', 'user')
            ->assertJsonPath('data.status', 'active')
            ->assertJsonPath('data.avatar', AvatarPreset::Default->value);

        $this->spa()->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'user@example.com');
    }

    public function test_registration_rejects_an_existing_email(): void
    {
        User::factory()->create(['email' => 'existing@example.com']);

        $this->spa()->postJson('/api/v1/auth/register', [
            'name' => 'Another User',
            'email' => ' EXISTING@example.com ',
            'password' => 'secret123',
        ])->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['email']]);
    }

    public function test_login_hides_whether_credentials_or_account_status_were_invalid(): void
    {
        User::factory()->create([
            'email' => 'inactive@example.com',
            'password' => 'secret123',
            'status' => 'inactive',
        ]);

        $this->spa()->postJson('/api/v1/auth/login', [
            'email' => 'inactive@example.com',
            'password' => 'secret123',
        ])->assertUnauthorized()
            ->assertJsonPath('message', 'Email atau kata sandi salah.');
    }

    public function test_login_establishes_a_session_for_an_active_user(): void
    {
        User::factory()->create([
            'email' => 'active@example.com',
            'password' => 'secret123',
            'status' => 'active',
        ]);

        $this->spa()->postJson('/api/v1/auth/login', [
            'email' => ' ACTIVE@example.com ',
            'password' => 'secret123',
        ])->assertOk()
            ->assertJsonPath('data.email', 'active@example.com');

        $this->spa()->getJson('/api/v1/auth/me')->assertOk();
    }

    public function test_profile_and_password_can_be_updated_by_the_authenticated_user(): void
    {
        $user = User::factory()->create([
            'password' => 'secret123',
            'bio' => 'Old bio',
            'avatar_path' => AvatarPreset::Default->value,
        ]);
        $otherUser = User::factory()->create(['name' => 'Unaffected User']);

        $this->spa()->actingAs($user)->patchJson('/api/v1/profile', [
            'name' => 'Updated Name',
            'bio' => '',
            'avatar' => AvatarPreset::PresetOne->value,
            'userId' => $otherUser->id,
        ])->assertOk()
            ->assertJsonPath('data.name', 'Updated Name')
            ->assertJsonPath('data.bio', '')
            ->assertJsonPath('data.avatar', AvatarPreset::PresetOne->value);
        $this->assertSame('Unaffected User', $otherUser->fresh()->name);

        $this->spa()->actingAs($user)->patchJson('/api/v1/profile/password', [
            'currentPassword' => 'secret123',
            'newPassword' => 'newSecret456',
        ])->assertOk()
            ->assertJsonPath('data', null)
            ->assertJsonPath('meta', []);

        $this->assertTrue(Hash::check(
            'newSecret456',
            $user->fresh()->password,
        ));
    }

    public function test_logout_invalidates_the_authenticated_session(): void
    {
        User::factory()->create([
            'email' => 'logout@example.com',
            'password' => 'secret123',
        ]);

        $this->spa()->postJson('/api/v1/auth/login', [
            'email' => 'logout@example.com',
            'password' => 'secret123',
        ])->assertOk();

        $this->spa()->postJson('/api/v1/auth/logout')->assertOk();
        Auth::forgetGuards();
        $this->spa()->getJson('/api/v1/auth/me')->assertUnauthorized();
    }

    public function test_profile_and_password_validation_errors_use_the_api_error_shape(): void
    {
        $user = User::factory()->create(['password' => 'secret123']);

        $this->spa()->actingAs($user)->patchJson('/api/v1/profile', [
            'name' => 'X',
            'avatar' => '/media/avatars/unlisted.webp',
        ])->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['name', 'avatar']]);

        $this->spa()->actingAs($user)->patchJson('/api/v1/profile/password', [
            'currentPassword' => 'wrong',
            'newPassword' => 'newSecret456',
        ])->assertUnprocessable()
            ->assertJsonPath('errors.currentPassword.0', 'Kata sandi saat ini salah.');
    }

    public function test_an_inactive_user_cannot_reuse_an_authenticated_session(): void
    {
        $user = User::factory()->create([
            'email' => 'deactivated@example.com',
            'password' => 'secret123',
        ]);
        $this->spa()->postJson('/api/v1/auth/login', [
            'email' => 'deactivated@example.com',
            'password' => 'secret123',
        ])->assertOk();

        $user->forceFill(['status' => 'inactive'])->save();
        Auth::forgetGuards();

        $this->spa()->getJson('/api/v1/auth/me')
            ->assertUnauthorized()
            ->assertJsonPath('message', 'Akun tidak aktif.');
    }

    private function spa(): static
    {
        return $this->withHeaders([
            'Origin' => 'http://localhost:5173',
            'Accept' => 'application/json',
        ]);
    }
}
