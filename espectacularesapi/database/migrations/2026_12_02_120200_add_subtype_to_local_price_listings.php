<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration { public function up(): void { Schema::table('local_price_listings', fn (Blueprint $table) => $table->string('subtype', 80)->nullable()->after('type')); } public function down(): void { Schema::table('local_price_listings', fn (Blueprint $table) => $table->dropColumn('subtype')); } };
