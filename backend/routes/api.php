<?php

use App\Http\Controllers\Api\V1\Admin\AboutContentController as AdminAboutContentController;
use App\Http\Controllers\Api\V1\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\V1\Admin\CommentController as AdminCommentController;
use App\Http\Controllers\Api\V1\Admin\ContactMessageController as AdminContactMessageController;
use App\Http\Controllers\Api\V1\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\RecipeController as AdminRecipeController;
use App\Http\Controllers\Api\V1\Admin\TeamMemberController as AdminTeamMemberController;
use App\Http\Controllers\Api\V1\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Catalog\AuthorController;
use App\Http\Controllers\Api\V1\Catalog\CategoryController;
use App\Http\Controllers\Api\V1\Catalog\CommentController;
use App\Http\Controllers\Api\V1\Catalog\RatingController;
use App\Http\Controllers\Api\V1\Catalog\RecipeController;
use App\Http\Controllers\Api\V1\Contact\ContactController;
use App\Http\Controllers\Api\V1\Content\AboutController;
use App\Http\Controllers\Api\V1\Content\TeamController;
use App\Http\Controllers\Api\V1\Owned\OwnedRecipeController;
use App\Http\Controllers\Api\V1\Owned\SavedRecipeController;
use App\Http\Controllers\Api\V1\Profile\ProfileController;
use App\Http\Middleware\EnsureActiveAccount;
use App\Http\Middleware\EnsureAdmin;
use Illuminate\Support\Facades\Route;

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::get('/recipes', [RecipeController::class, 'index']);
Route::get('/recipes/{slug}', [RecipeController::class, 'show']);
Route::get('/recipes/{slug}/comments', [CommentController::class, 'index']);
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{slug}', [CategoryController::class, 'show']);
Route::get('/authors/{id}', [AuthorController::class, 'show'])->whereNumber('id');
Route::get('/content/about', [AboutController::class, 'show']);
Route::get('/content/team', [TeamController::class, 'index']);
Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:contact');

Route::middleware(['auth:sanctum', EnsureActiveAccount::class])->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::patch('/profile', [ProfileController::class, 'update']);
    Route::patch('/profile/password', [ProfileController::class, 'changePassword']);
    Route::post('/recipes', [RecipeController::class, 'store']);
    Route::post('/recipes/{slug}/ratings', [RatingController::class, 'store']);
    Route::delete('/recipes/{slug}/ratings', [RatingController::class, 'destroy']);
    Route::post('/recipes/{slug}/comments', [CommentController::class, 'store']);
    Route::patch('/comments/{comment}', [CommentController::class, 'update'])->whereNumber('comment');
    Route::delete('/comments/{comment}', [CommentController::class, 'destroy'])->whereNumber('comment');
    Route::get('/me/recipes', [OwnedRecipeController::class, 'index']);
    Route::delete('/me/recipes/{recipe}', [OwnedRecipeController::class, 'destroy'])->whereNumber('recipe');
    Route::get('/me/saved', [SavedRecipeController::class, 'index']);
    Route::post('/me/saved/{recipe}', [SavedRecipeController::class, 'store'])->whereNumber('recipe');
    Route::delete('/me/saved/{recipe}', [SavedRecipeController::class, 'destroy'])->whereNumber('recipe');
});

Route::middleware(['auth:sanctum', EnsureActiveAccount::class, EnsureAdmin::class])
    ->prefix('/admin')
    ->group(function () {
        Route::get('/dashboard', [AdminDashboardController::class, 'show']);
        Route::get('/recipes', [AdminRecipeController::class, 'index']);
        Route::patch('/recipes/{recipe}/status', [AdminRecipeController::class, 'updateStatus'])
            ->whereNumber('recipe');
        Route::delete('/recipes/{recipe}', [AdminRecipeController::class, 'destroy'])
            ->whereNumber('recipe');
        Route::get('/categories', [AdminCategoryController::class, 'index']);
        Route::post('/categories', [AdminCategoryController::class, 'store']);
        Route::get('/categories/{category}', [AdminCategoryController::class, 'show'])
            ->whereNumber('category');
        Route::patch('/categories/{category}', [AdminCategoryController::class, 'update'])
            ->whereNumber('category');
        Route::delete('/categories/{category}', [AdminCategoryController::class, 'destroy'])
            ->whereNumber('category');
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::patch('/users/{user}/status', [AdminUserController::class, 'updateStatus'])
            ->whereNumber('user');
        Route::get('/messages', [AdminContactMessageController::class, 'index']);
        Route::get('/messages/{message}', [AdminContactMessageController::class, 'show'])
            ->whereNumber('message');
        Route::patch('/messages/{message}', [AdminContactMessageController::class, 'update'])
            ->whereNumber('message');
        Route::delete('/messages/{message}', [AdminContactMessageController::class, 'destroy'])
            ->whereNumber('message');
        Route::get('/comments', [AdminCommentController::class, 'index']);
        Route::patch('/comments/{comment}', [AdminCommentController::class, 'update'])
            ->whereNumber('comment');
        Route::delete('/comments/{comment}', [AdminCommentController::class, 'destroy'])
            ->whereNumber('comment');
        Route::get('/content/about', [AdminAboutContentController::class, 'show']);
        Route::put('/content/about', [AdminAboutContentController::class, 'update']);
        Route::get('/team', [AdminTeamMemberController::class, 'index']);
        Route::post('/team', [AdminTeamMemberController::class, 'store']);
        Route::patch('/team/{member}', [AdminTeamMemberController::class, 'update'])
            ->whereNumber('member');
        Route::delete('/team/{member}', [AdminTeamMemberController::class, 'destroy'])
            ->whereNumber('member');
    });
