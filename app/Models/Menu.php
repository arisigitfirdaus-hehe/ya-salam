<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Menu extends Model
{
    protected $fillable = [
        'kategori_id',
        'nama',
        'deskripsi',
        'foto',
        'stok',
        'satuan',
        'is_aktif',
        'is_favorit',
    ];

    protected function casts(): array
    {
        return [
            'stok' => 'integer',
            'is_aktif' => 'boolean',
            'is_favorit' => 'boolean',
        ];
    }

    public function kategori(): BelongsTo
    {
        return $this->belongsTo(Kategori::class);
    }

    public function varian(): HasMany
    {
        return $this->hasMany(MenuVarian::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
