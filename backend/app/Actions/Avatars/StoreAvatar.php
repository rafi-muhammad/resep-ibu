<?php

namespace App\Actions\Avatars;

use App\Support\AvatarUrl;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class StoreAvatar
{
    /**
     * Menyimpan avatar hasil upload lalu menghapus avatar tersimpan sebelumnya.
     */
    public function handle(UploadedFile $file, ?string $previous = null): string
    {
        $path = $file->store('avatars', 'public');

        if (! is_string($path)) {
            throw new RuntimeException('Avatar gagal disimpan.');
        }

        $this->delete($previous);

        return $path;
    }

    public function delete(?string $path): void
    {
        if (! AvatarUrl::isStored($path)) {
            return;
        }

        $disk = Storage::disk('public');

        if ($disk->exists($path) && ! $disk->delete($path)) {
            report(new RuntimeException('Avatar lama tidak dapat dihapus.'));
        }
    }
}
