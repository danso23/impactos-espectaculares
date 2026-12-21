<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('zones', function (Blueprint $table) {
            $table->dropUnique('zones_city_key_name_unique');
            $table->dropIndex('zones_city_key_is_active_index');
            $table->dropColumn(['city', 'city_key']);
            $table->unique('name');
        });
    }

    public function down(): void
    {
        Schema::table('zones', function (Blueprint $table) {
            $table->dropUnique('zones_name_unique');
            $table->string('city', 120)->default('');
            $table->string('city_key', 120)->default('');
            $table->unique(['city_key', 'name']);
            $table->index(['city_key', 'is_active']);
        });
    }
};
