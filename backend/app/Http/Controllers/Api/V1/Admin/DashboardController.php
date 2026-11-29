<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\ContactMessage;
use App\Models\Recipe;
use App\Models\TeamMember;
use App\Models\User;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function show(): JsonResponse
    {
        $recipes = Recipe::query()
            ->selectRaw(
                'COUNT(*) AS total, SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) AS active, SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) AS drafts',
                ['active', 'draft'],
            )
            ->firstOrFail();
        $users = User::query()
            ->selectRaw(
                'COUNT(*) AS total, SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) AS active',
                ['active'],
            )
            ->firstOrFail();
        $messages = ContactMessage::query()
            ->selectRaw(
                'COUNT(*) AS total, SUM(CASE WHEN read_at IS NULL THEN 1 ELSE 0 END) AS unread',
            )
            ->firstOrFail();

        return ApiResponse::success([
            'recipes' => (int) $recipes->total,
            'activeRecipes' => (int) $recipes->active,
            'draftRecipes' => (int) $recipes->drafts,
            'categories' => Category::query()->count(),
            'users' => (int) $users->total,
            'activeUsers' => (int) $users->active,
            'messages' => (int) $messages->total,
            'unreadMessages' => (int) $messages->unread,
            'teamMembers' => TeamMember::query()->count(),
            'savedRecipes' => (int) DB::table('saved_recipes')->count(),
        ]);
    }
}
