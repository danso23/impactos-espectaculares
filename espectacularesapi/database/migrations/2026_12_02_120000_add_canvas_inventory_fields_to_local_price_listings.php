<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration { public function up(): void { Schema::table('local_price_listings', function (Blueprint $table) { $table->string('client_name')->nullable()->after('location'); $table->string('ad_number',80)->nullable()->after('client_name'); $table->string('measure',100)->nullable()->after('ad_number'); $table->string('campaign')->nullable()->after('measure'); $table->date('received_at')->nullable()->after('campaign'); $table->string('image_path')->nullable()->after('received_at'); }); } public function down(): void { Schema::table('local_price_listings', function (Blueprint $table) { $table->dropColumn(['client_name','ad_number','measure','campaign','received_at','image_path']); }); } };
