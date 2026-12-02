<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
return new class extends Migration { public function up(): void { DB::statement('ALTER TABLE local_price_listings MODIFY listing_number VARCHAR(50) NULL, MODIFY location VARCHAR(255) NULL'); } public function down(): void {} };
