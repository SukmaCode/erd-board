<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('boards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('owner_id')->constrained('users')->cascadeOnDelete();
            $table->string('title', 150);
            $table->text('description')->nullable();
            $table->string('dialect', 20)->default('mysql');
            $table->string('share_token', 64)->nullable()->unique('uq_boards_share_token');
            $table->boolean('is_public')->default(false)->index('idx_boards_public');

            // Jangan gunakan ->default() pada kolom JSON untuk kompatibilitas MySQL/MariaDB
            $table->json('nodes_json')->nullable();
            $table->json('edges_json')->nullable();
            $table->json('viewport_json')->nullable();

            $table->foreignId('last_edited_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('canvas_updated_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['owner_id', 'updated_at'], 'idx_boards_owner_updated');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('boards');
    }
};
