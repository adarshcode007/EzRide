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
        Schema::table('cabs', function (Blueprint $table) {
            $table->decimal('base_fare', 10, 2)->default(300.00);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('cabs', function (Blueprint $table) {
            $table->dropColumn('base_fare');
        });
    }
};
