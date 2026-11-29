<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 60)->unique();
            $table->string('slug', 120)->unique();
            $table->string('description', 200);
            $table->string('image_path')->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
        });

        Schema::create('recipes', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 160)->unique();
            $table->string('title', 100);
            $table->string('excerpt', 200);
            $table->text('story')->nullable();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->foreignId('author_id')->constrained('users')->restrictOnDelete();
            $table->string('image_path')->nullable();
            $table->unsignedSmallInteger('prep_minutes');
            $table->unsignedSmallInteger('cook_minutes');
            $table->unsignedTinyInteger('servings');
            $table->string('difficulty', 20);
            $table->string('status', 20)->default('active');
            $table->unsignedInteger('popularity')->default(0);
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->index(['status', 'published_at', 'id']);
            $table->index(['status', 'popularity', 'title']);
            $table->index(['category_id', 'status', 'published_at']);
            $table->index(['author_id', 'created_at']);
        });

        Schema::create('recipe_ingredient_groups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipe_id')->constrained()->cascadeOnDelete();
            $table->string('title')->nullable();
            $table->unsignedSmallInteger('position');
            $table->timestamps();
            $table->index(['recipe_id', 'position']);
        });

        Schema::create('recipe_ingredients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ingredient_group_id')
                ->constrained('recipe_ingredient_groups')
                ->cascadeOnDelete();
            $table->string('item', 200);
            $table->unsignedSmallInteger('position');
            $table->timestamps();
            $table->index(['ingredient_group_id', 'position']);
        });

        Schema::create('recipe_steps', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipe_id')->constrained()->cascadeOnDelete();
            $table->string('body', 500);
            $table->unsignedSmallInteger('position');
            $table->timestamps();
            $table->index(['recipe_id', 'position']);
        });

        Schema::create('saved_recipes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('recipe_id')->constrained()->cascadeOnDelete();
            $table->timestamp('created_at')->useCurrent();
            $table->unique(['user_id', 'recipe_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('saved_recipes');
        Schema::dropIfExists('recipe_steps');
        Schema::dropIfExists('recipe_ingredients');
        Schema::dropIfExists('recipe_ingredient_groups');
        Schema::dropIfExists('recipes');
        Schema::dropIfExists('categories');
    }
};
