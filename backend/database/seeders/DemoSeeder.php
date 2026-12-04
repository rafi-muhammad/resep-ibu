<?php

namespace Database\Seeders;

use App\Models\AboutContent;
use App\Models\Category;
use App\Models\ContactMessage;
use App\Models\Rating;
use App\Models\Recipe;
use App\Models\RecipeComment;
use App\Models\TeamMember;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

/**
 * Data demo yang mencerminkan fixture frontend (`frontend/src/mocks`).
 * Seluruh operasi idempoten: aman dijalankan berulang pada DB yang sama.
 *
 * Catatan rating: frontend menampilkan angka demo seperti `4.6` dari 134
 * penilaian, sedangkan backend menyimpan satu penilaian per pengguna demo.
 * Seeder ini membuat rating nyata dari akun demo sehingga agregat yang
 * ditampilkan berasal dari tabel `ratings`, bukan angka karangan.
 */
class DemoSeeder extends Seeder
{
    /**
     * @var array<string, User>
     */
    private array $users = [];

    public function run(): void
    {
        $data = $this->demoData();

        $this->seedUsers($data['users'], $data['demoPassword']);
        $categories = $this->seedCategories($data['categories']);

        $this->seedRecipes($data['recipes'], $categories);
        $this->seedAbout($data['about']);
        $this->seedTeam($data['team']);
        $this->seedMessages($data['messages']);
        $this->seedSavedRecipes($data['recipes']);
        $this->seedComments();
    }

    /**
     * @return array<string, mixed>
     */
    private function demoData(): array
    {
        $path = database_path('seeders/data/demo.json');

        return json_decode(File::get($path), true, flags: JSON_THROW_ON_ERROR);
    }

    /**
     * @param  array<int, array<string, mixed>>  $rows
     */
    private function seedUsers(array $rows, string $password): void
    {
        foreach ($rows as $row) {
            $joinedAt = CarbonImmutable::parse($row['joinedAt']);

            $user = User::query()->updateOrCreate(
                ['email' => $row['email']],
                [
                    'name' => $row['name'],
                    'password' => $password,
                    'role' => $row['role'],
                    'bio' => $row['bio'],
                    'avatar_path' => $row['avatar'],
                    'status' => $row['status'],
                    'created_at' => $joinedAt,
                    'updated_at' => $joinedAt,
                ],
            );

            $this->users[$row['id']] = $user;
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $rows
     * @return array<string, Category>
     */
    private function seedCategories(array $rows): array
    {
        $categories = [];

        foreach ($rows as $row) {
            $categories[$row['id']] = Category::query()->updateOrCreate(
                ['slug' => $row['slug']],
                [
                    'name' => $row['name'],
                    'description' => $row['description'],
                    'image_path' => $row['image'],
                    'status' => $row['status'],
                ],
            );
        }

        return $categories;
    }

    /**
     * @param  array<int, array<string, mixed>>  $rows
     * @param  array<string, Category>  $categories
     */
    private function seedRecipes(array $rows, array $categories): void
    {
        foreach ($rows as $row) {
            $publishedAt = isset($row['publishedAt']) ? CarbonImmutable::parse($row['publishedAt']) : null;

            $recipe = Recipe::query()->updateOrCreate(
                ['slug' => $row['slug']],
                [
                    'title' => $row['title'],
                    'excerpt' => $row['excerpt'],
                    'story' => $row['story'] ?? null,
                    'category_id' => $categories[$row['categoryId']]->id,
                    'author_id' => $this->users[$row['authorId']]->id,
                    'image_path' => $row['image'],
                    'prep_minutes' => (int) $row['prepMinutes'],
                    'cook_minutes' => (int) $row['cookMinutes'],
                    'servings' => (int) $row['servings'],
                    'difficulty' => $row['difficulty'],
                    'status' => $row['status'],
                    'popularity' => (int) $row['popularity'],
                    'published_at' => $publishedAt,
                    'created_at' => $publishedAt,
                    'updated_at' => $publishedAt,
                ],
            );

            $recipe->ingredientGroups()->delete();
            $recipe->steps()->delete();

            foreach (array_values($row['ingredients']) as $groupIndex => $group) {
                $recipe->ingredientGroups()->create([
                    'title' => $group['title'] ?? null,
                    'position' => $groupIndex + 1,
                ])->ingredients()->createMany(
                    collect(array_values($group['items']))
                        ->map(fn (string $item, int $itemIndex): array => [
                            'item' => $item,
                            'position' => $itemIndex + 1,
                        ])
                        ->all(),
                );
            }

            foreach (array_values($row['steps']) as $stepIndex => $step) {
                $recipe->steps()->create([
                    'body' => $step,
                    'position' => $stepIndex + 1,
                ]);
            }

            $this->seedRatings($recipe, $row);
        }
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private function seedRatings(Recipe $recipe, array $row): void
    {
        $target = max(1, min(5, (int) round((float) ($row['rating'] ?? 4))));
        $raters = collect($this->users)
            ->filter(fn (User $user): bool => $user->status === 'active')
            ->reject(fn (User $user): bool => $user->getKey() === $recipe->author_id)
            ->values();

        foreach ($raters as $index => $rater) {
            $score = max(1, min(5, $target + ($index % 2 === 0 ? 0 : ($index === 1 ? -1 : 1))));

            Rating::query()->updateOrCreate(
                [
                    'recipe_id' => $recipe->getKey(),
                    'user_id' => $rater->getKey(),
                ],
                ['score' => $score],
            );
        }
    }

    /**
     * @param  array<string, mixed>  $about
     */
    private function seedAbout(array $about): void
    {
        AboutContent::query()->updateOrCreate(
            ['id' => 1],
            [
                'title' => $about['title'],
                'intro' => $about['intro'],
                'story' => $about['story'],
                'values' => collect($about['values'])
                    ->map(fn (array $value): array => [
                        'title' => $value['title'],
                        'description' => $value['description'],
                    ])
                    ->all(),
            ],
        );
    }

    /**
     * @param  array<int, array<string, mixed>>  $rows
     */
    private function seedTeam(array $rows): void
    {
        foreach ($rows as $row) {
            TeamMember::query()->updateOrCreate(
                ['name' => $row['name'], 'role' => $row['role']],
                [
                    'bio' => $row['bio'],
                    'avatar_path' => $row['avatar'],
                    'status' => $row['status'],
                    'position' => (int) $row['order'],
                ],
            );
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $rows
     */
    private function seedMessages(array $rows): void
    {
        foreach ($rows as $row) {
            $createdAt = CarbonImmutable::parse($row['createdAt']);

            ContactMessage::query()->updateOrCreate(
                ['email' => $row['email'], 'subject' => $row['subject']],
                [
                    'name' => $row['name'],
                    'topic' => $row['topic'],
                    'message' => $row['message'],
                    'read_at' => $row['read'] ? $createdAt : null,
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ],
            );
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $rows
     */
    private function seedSavedRecipes(array $rows): void
    {
        $reader = $this->users['user-pembaca-1'] ?? null;

        if ($reader === null) {
            return;
        }

        $recipeIds = Recipe::query()
            ->whereIn('slug', collect($rows)->take(3)->pluck('slug')->all())
            ->pluck('id')
            ->all();

        if ($recipeIds !== []) {
            $reader->savedRecipes()->syncWithoutDetaching($recipeIds);
        }
    }

    /**
     * Komentar demo untuk beberapa resep populer. Salah satunya disembunyikan
     * agar alur moderasi admin dapat diuji tanpa membuat data baru.
     */
    private function seedComments(): void
    {
        $samples = [
            ['recipe' => 'rendang-daging-sapi', 'user' => 'user-pembaca-1', 'days' => 1, 'status' => 'visible', 'body' => 'Rendangnya kaya rempah. Saya masak lebih lama supaya kuahnya benar-benar menyusut.'],
            ['recipe' => 'rendang-daging-sapi', 'user' => 'user-dapur', 'days' => 3, 'status' => 'visible', 'body' => 'Terima kasih sudah mencoba! Kalau suka pedas, cabai bisa ditambah sedikit.'],
            ['recipe' => 'soto-ayam-kampung', 'user' => 'user-pembaca-1', 'days' => 2, 'status' => 'visible', 'body' => 'Kuahnya segar dan tidak terlalu berat. Cocok untuk makan siang keluarga.'],
            ['recipe' => 'rawon-daging', 'user' => 'user-admin', 'days' => 4, 'status' => 'visible', 'body' => 'Kluweknya memberi warna dan rasa yang khas. Pastikan direbus sampai daging empuk.'],
            ['recipe' => 'pisang-goreng-crispy', 'user' => 'user-pembaca-1', 'days' => 5, 'status' => 'visible', 'body' => 'Camilan favorit anak-anak. Saya tambahkan sedikit gula halus sebelum disajikan.'],
            ['recipe' => 'es-jeruk-peras', 'user' => 'user-pembaca-1', 'days' => 6, 'status' => 'visible', 'body' => 'Segar untuk cuaca panas. Jeruknya sebaiknya diperas saat akan diminum.'],
            ['recipe' => 'klepon-gula-merah', 'user' => 'user-admin', 'days' => 7, 'status' => 'visible', 'body' => 'Gula merahnya meleleh sempurna. Jangan lupa taburi kelapa parut setelah matang.'],
            ['recipe' => 'soto-ayam-kampung', 'user' => 'user-admin', 'days' => 8, 'status' => 'hidden', 'body' => 'Komentar contoh yang disembunyikan admin untuk menguji moderasi.'],
        ];

        foreach ($samples as $sample) {
            $recipe = Recipe::query()->where('slug', $sample['recipe'])->first();
            $user = $this->users[$sample['user']] ?? null;

            if ($recipe === null || $user === null) {
                continue;
            }

            $createdAt = CarbonImmutable::now()->subDays($sample['days']);

            RecipeComment::query()->firstOrCreate(
                [
                    'recipe_id' => $recipe->getKey(),
                    'user_id' => $user->getKey(),
                    'body' => $sample['body'],
                ],
                [
                    'status' => $sample['status'],
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ],
            );
        }
    }
}
