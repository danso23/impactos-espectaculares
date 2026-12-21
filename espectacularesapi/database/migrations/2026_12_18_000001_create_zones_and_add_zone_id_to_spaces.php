<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('zones', function (Blueprint $table) {
            $table->id();
            $table->string('city', 120);
            // Versión normalizada de la ciudad para asociar texto manual sin
            // distinguir mayúsculas, acentos ni espacios repetidos.
            $table->string('city_key', 120);
            $table->string('name', 120);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['city_key', 'name']);
            $table->index(['city_key', 'is_active']);
        });

        Schema::table('spaces', function (Blueprint $table) {
            $table->foreignId('zone_id')->nullable()->after('title')->constrained('zones')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('spaces', function (Blueprint $table) {
            $table->dropConstrainedForeignId('zone_id');
        });

        Schema::dropIfExists('zones');
    }
};
