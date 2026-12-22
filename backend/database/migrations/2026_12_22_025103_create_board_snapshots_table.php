<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('board_snapshots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('board_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('version_number');
            $table->string('label', 100);
            $table->text('notes')->nullable();
            $table->json('nodes_json');
            $table->json('edges_json');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('created_at')->useCurrent();

            $table->unique(['board_id', 'version_number'], 'uq_snapshots_board_version');
            $table->index(['board_id', 'created_at'], 'idx_snapshots_board_created');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('board_snapshots');
    }
};
