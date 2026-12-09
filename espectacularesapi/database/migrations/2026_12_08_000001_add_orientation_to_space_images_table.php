<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasColumn('space_images', 'orientation')) {
            return;
        }

        Schema::table('space_images', function (Blueprint $table) {
            $table->string('orientation', 10)->default('horizontal')->after('is_cover');
        });
    }

    public function down(): void
    {
        if (!Schema::hasColumn('space_images', 'orientation')) {
            return;
        }

        Schema::table('space_images', function (Blueprint $table) {
            $table->dropColumn('orientation');
        });
    }
};
