<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'kode_pesanan',
        'nama_pemesan',
        'tipe_pesanan',
        'keterangan_lokasi',
        'catatan_umum',
        'metode_bayar',
        'bukti_qris',
        'total_harga',
        'status_bayar',
        'status_pesanan',
        'verified_at',
        'verified_by',
    ];

    protected function casts(): array
    {
        return [
            'total_harga' => 'integer',
            'verified_at' => 'datetime',
        ];
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function verifiedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
