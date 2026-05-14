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
        Schema::table('bus_bookings', function (Blueprint $table) {
            $table->foreignId('schedule_id')->nullable()->change();
            $table->foreignId('bus_id')->nullable()->constrained('buses')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('bus_bookings', function (Blueprint $table) {
            $table->foreignId('schedule_id')->nullable(false)->change();
            $table->dropConstrainedColumn('bus_id');
        });
    }
};
