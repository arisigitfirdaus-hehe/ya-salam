<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kategori extends Model
{
    protected $table = 'kategoris';

    protected $fillable = [
        'nama',
        'ikon',
    ];

    public function menus(): HasMany
    {
        return $this->hasMany(Menu::class);
    }
}
