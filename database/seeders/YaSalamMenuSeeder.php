<?php

namespace Database\Seeders;

use App\Models\Kategori;
use App\Models\Menu;
use Illuminate\Database\Seeder;

class YaSalamMenuSeeder extends Seeder
{
    /**
     * Seed the application's menu data.
     */
    public function run(): void
    {
        $kategoriData = [
            'Bakso & Mie' => [
                'ikon' => 'bowl',
                'menus' => [
                    [
                        'nama' => 'Baso Ya Salam',
                        'deskripsi' => 'Bakso sapi khas Ya Salam.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Kecil', 'harga' => 10000],
                            ['label' => 'Besar', 'harga' => 15000],
                        ],
                    ],
                    [
                        'nama' => 'Mie Ayam',
                        'deskripsi' => 'Mie ayam gurih dengan topping ayam.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 10000],
                        ],
                    ],
                    [
                        'nama' => 'Mie Kocok',
                        'deskripsi' => 'Mie kocok dengan kuah kaldu sapi.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 12000],
                        ],
                    ],
                ],
            ],
            'Sate, Sop & Soto' => [
                'ikon' => 'grill',
                'menus' => [
                    [
                        'nama' => 'Sate Ayam',
                        'deskripsi' => 'Sate ayam bakar dengan bumbu kacang.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 15000],
                        ],
                    ],
                    [
                        'nama' => 'Sop Daging',
                        'deskripsi' => 'Sop daging sapi dengan kuah bening.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 15000],
                        ],
                    ],
                    [
                        'nama' => 'Soto Ayam',
                        'deskripsi' => 'Soto ayam dengan kuah kuning.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 12000],
                        ],
                    ],
                ],
            ],
            'Nasi & Lauk' => [
                'ikon' => 'rice',
                'menus' => [
                    [
                        'nama' => 'Nasi Menggono',
                        'deskripsi' => 'Nasi dengan aneka lauk khas.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 12000],
                        ],
                    ],
                    [
                        'nama' => 'Nasi Uduk',
                        'deskripsi' => 'Nasi uduk gurih dengan lauk pilihan.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 10000],
                        ],
                    ],
                    [
                        'nama' => 'Nasi Kebuli',
                        'deskripsi' => 'Nasi kebuli beraroma rempah.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 18000],
                        ],
                    ],
                    [
                        'nama' => 'Ayam Goreng MBG',
                        'deskripsi' => 'Ayam goreng renyah.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 15000],
                        ],
                    ],
                    [
                        'nama' => 'Ayam Bakar MBG',
                        'deskripsi' => 'Ayam bakar dengan bumbu spesial.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 17000],
                        ],
                    ],
                    [
                        'nama' => 'Pais Ayam',
                        'deskripsi' => 'Pais ayam dibungkus daun pisang.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 8000],
                        ],
                    ],
                    [
                        'nama' => 'Pais Teri',
                        'deskripsi' => 'Pais teri dibungkus daun pisang.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 7000],
                        ],
                    ],
                    [
                        'nama' => 'Pais Ikan Asin',
                        'deskripsi' => 'Pais ikan asin dibungkus daun pisang.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 7000],
                        ],
                    ],
                ],
            ],
            'Jajanan' => [
                'ikon' => 'snack',
                'menus' => [
                    [
                        'nama' => 'Jajanan Serba 10rb',
                        'deskripsi' => 'Aneka jajanan dengan harga seragam 10 ribu.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 10000],
                        ],
                    ],
                ],
            ],
            'Minuman' => [
                'ikon' => 'coffee',
                'menus' => [
                    [
                        'nama' => 'Kopi',
                        'deskripsi' => 'Kopi seduh hangat.',
                        'satuan' => 'gelas',
                        'varian' => [
                            ['label' => 'Gelas', 'harga' => 8000],
                        ],
                    ],
                    [
                        'nama' => 'Susu',
                        'deskripsi' => 'Minuman susu segar.',
                        'satuan' => 'gelas',
                        'varian' => [
                            ['label' => 'Gelas', 'harga' => 10000],
                        ],
                    ],
                    [
                        'nama' => 'Le Minerale',
                        'deskripsi' => 'Air mineral botol.',
                        'satuan' => 'botol',
                        'varian' => [
                            ['label' => 'Botol', 'harga' => 4000],
                        ],
                    ],
                    [
                        'nama' => 'Teh Pucuk',
                        'deskripsi' => 'Teh dalam kemasan botol.',
                        'satuan' => 'botol',
                        'varian' => [
                            ['label' => 'Botol', 'harga' => 5000],
                        ],
                    ],
                    [
                        'nama' => 'Jus Buah Segar',
                        'deskripsi' => 'Jus dari buah pilihan.',
                        'satuan' => 'gelas',
                        'varian' => [
                            ['label' => 'Gelas', 'harga' => 12000],
                        ],
                    ],
                ],
            ],
            'Petis & Asinan' => [
                'ikon' => 'pickle',
                'menus' => [
                    [
                        'nama' => 'Petis',
                        'deskripsi' => 'Petis khas dengan cita rasa gurih.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 10000],
                        ],
                    ],
                    [
                        'nama' => 'Asinan',
                        'deskripsi' => 'Asinan segar dengan bumbu kacang.',
                        'satuan' => 'porsi',
                        'varian' => [
                            ['label' => 'Porsi', 'harga' => 10000],
                        ],
                    ],
                ],
            ],
        ];

        foreach ($kategoriData as $namaKategori => $dataKategori) {
            $kategori = Kategori::updateOrCreate(
                ['nama' => $namaKategori],
                ['ikon' => $dataKategori['ikon']],
            );

            foreach ($dataKategori['menus'] as $dataMenu) {
                $menu = Menu::updateOrCreate(
                    [
                        'kategori_id' => $kategori->id,
                        'nama' => $dataMenu['nama'],
                    ],
                    [
                        'deskripsi' => $dataMenu['deskripsi'],
                        'stok' => 50,
                        'satuan' => $dataMenu['satuan'],
                        'is_aktif' => true,
                        'is_favorit' => in_array($dataMenu['nama'], ['Baso Ya Salam', 'Mie Ayam'], true),
                    ],
                );

                foreach ($dataMenu['varian'] as $varian) {
                    $menu->varian()->updateOrCreate(
                        ['label' => $varian['label']],
                        ['harga' => $varian['harga']],
                    );
                }
            }
        }
    }
}
