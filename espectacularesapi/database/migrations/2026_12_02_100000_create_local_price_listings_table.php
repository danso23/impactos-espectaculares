<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('local_price_listings', function (Blueprint $table) {
            $table->id();
            $table->string('listing_number', 50)->unique();
            $table->string('location');
            $table->string('type', 80)->nullable();
            $table->string('view', 80)->nullable();
            $table->boolean('has_lights')->default(false);
            $table->decimal('width_m', 10, 2)->nullable();
            $table->decimal('height_m', 10, 2)->nullable();
            $table->decimal('monthly_rent', 12, 2)->nullable();
            $table->string('coordinates', 120)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('local_price_listings');
    }
};
