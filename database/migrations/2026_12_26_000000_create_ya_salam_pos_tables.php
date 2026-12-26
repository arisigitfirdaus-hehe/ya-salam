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
        Schema::create('kategoris', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->string('ikon')->nullable();
            $table->timestamps();
        });

        Schema::create('menus', function (Blueprint $table) {
            $table->id();
            $table->foreignId('kategori_id')->constrained('kategoris')->cascadeOnDelete();
            $table->string('nama');
            $table->text('deskripsi')->nullable();
            $table->string('foto')->nullable();
            $table->unsignedInteger('stok')->default(0);
            $table->string('satuan')->default('porsi');
            $table->boolean('is_aktif')->default(true);
            $table->timestamps();
        });

        Schema::create('menu_varians', function (Blueprint $table) {
            $table->id();
            $table->foreignId('menu_id')->constrained('menus')->cascadeOnDelete();
            $table->string('label');
            $table->unsignedInteger('harga');
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('kode_pesanan')->unique();
            $table->string('nama_pemesan');
            $table->enum('tipe_pesanan', ['Makan di Tempat', 'Take Away']);
            $table->string('keterangan_lokasi')->nullable();
            $table->string('catatan_umum', 250)->nullable();
            $table->enum('metode_bayar', ['qris', 'tunai']);
            $table->string('bukti_qris')->nullable();
            $table->unsignedInteger('total_harga');
            $table->enum('status_bayar', ['menunggu', 'lunas', 'ditolak'])->default('menunggu');
            $table->enum('status_pesanan', ['baru', 'diproses', 'siap', 'selesai', 'dibatalkan'])->default('baru');
            $table->timestamp('verified_at')->nullable();
            $table->unsignedBigInteger('verified_by')->nullable();
            $table->timestamps();
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('menu_id')->nullable()->constrained('menus')->nullOnDelete();
            $table->string('nama_menu');
            $table->string('varian_label')->nullable();
            $table->unsignedInteger('harga');
            $table->unsignedInteger('qty');
            $table->string('catatan_item', 150)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('menu_varians');
        Schema::dropIfExists('menus');
        Schema::dropIfExists('kategoris');
    }
};
