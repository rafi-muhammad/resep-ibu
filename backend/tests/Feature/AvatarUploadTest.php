<?php

namespace Tests\Feature;

use App\Models\TeamMember;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AvatarUploadTest extends TestCase
{
    use RefreshDatabase;

    private const JPEG = '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==';

    public function test_profile_avatar_upload_replaces_the_previous_file(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['avatar_path' => 'avatars/old.jpg']);
        Storage::disk('public')->put('avatars/old.jpg', 'old');

        $response = $this->spa()->actingAs($user)
            ->patch('/api/v1/profile', [
                'avatar' => $this->jpeg('new-avatar.jpg'),
            ], ['Accept' => 'application/json'])
            ->assertOk();

        $avatar = $response->json('data.avatar');
        $this->assertIsString($avatar);
        $this->assertStringContainsString('/storage/avatars/', $avatar);

        $storedPath = 'avatars/'.basename(parse_url($avatar, PHP_URL_PATH) ?? '');
        Storage::disk('public')->assertExists($storedPath);
        Storage::disk('public')->assertMissing('avatars/old.jpg');
        $this->assertSame($storedPath, $user->fresh()->avatar_path);
    }

    public function test_profile_avatar_upload_rejects_invalid_mime_and_size(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $this->spa()->actingAs($user)
            ->patch('/api/v1/profile', [
                'avatar' => UploadedFile::fake()->createWithContent('dokumen.pdf', '%PDF-1.4 dokumen'),
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['avatar']]);

        $this->spa()->actingAs($user)
            ->patch('/api/v1/profile', [
                'avatar' => $this->jpeg('besar.jpg')->size(3000),
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['avatar']]);

        $this->assertNull($user->fresh()->avatar_path);
    }

    public function test_team_avatar_upload_lifecycle(): void
    {
        Storage::fake('public');
        $admin = $this->admin();

        $created = $this->spa()->actingAs($admin)
            ->post('/api/v1/admin/team', [
                'name' => 'Anggota Baru',
                'role' => 'Editor',
                'bio' => 'Menyunting resep keluarga.',
                'avatar' => $this->jpeg('team-1.jpg'),
            ], ['Accept' => 'application/json'])
            ->assertCreated();

        $memberId = $created->json('data.id');
        $firstPath = TeamMember::query()->findOrFail($memberId)->avatar_path;
        $this->assertIsString($firstPath);
        Storage::disk('public')->assertExists($firstPath);
        $this->assertStringContainsString('/storage/avatars/', (string) $created->json('data.avatar'));

        $this->spa()->actingAs($admin)
            ->patch("/api/v1/admin/team/{$memberId}", [
                'avatar' => $this->jpeg('team-2.jpg'),
            ], ['Accept' => 'application/json'])
            ->assertOk();

        $secondPath = TeamMember::query()->findOrFail($memberId)->avatar_path;
        $this->assertNotSame($firstPath, $secondPath);
        Storage::disk('public')->assertMissing($firstPath);
        Storage::disk('public')->assertExists($secondPath);

        $this->spa()->actingAs($admin)
            ->delete("/api/v1/admin/team/{$memberId}", [], ['Accept' => 'application/json'])
            ->assertOk();

        Storage::disk('public')->assertMissing($secondPath);
    }

    public function test_team_avatar_upload_rejects_invalid_file(): void
    {
        Storage::fake('public');
        $admin = $this->admin();

        $this->spa()->actingAs($admin)
            ->post('/api/v1/admin/team', [
                'name' => 'Anggota Baru',
                'role' => 'Editor',
                'bio' => 'Menyunting resep keluarga.',
                'avatar' => UploadedFile::fake()->createWithContent('dokumen.pdf', '%PDF-1.4 dokumen'),
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['avatar']]);

        $this->assertSame(0, TeamMember::query()->count());
    }

    private function jpeg(string $name): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, base64_decode(self::JPEG, true));
    }

    private function admin(): User
    {
        $user = User::factory()->create();
        $user->forceFill(['role' => 'admin'])->save();

        return $user;
    }

    private function spa(): static
    {
        return $this->withHeaders([
            'Origin' => 'http://localhost:5173',
            'Accept' => 'application/json',
        ]);
    }
}
