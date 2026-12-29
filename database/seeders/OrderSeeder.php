<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    private const BUSINESS_TIMEZONE = 'Asia/Jakarta';

    private const FIRST_NAMES = [
        'Alya', 'Bima', 'Citra', 'Dimas', 'Eka', 'Farhan', 'Gita', 'Hana',
        'Intan', 'Joko', 'Kartika', 'Lutfi', 'Maya', 'Naufal', 'Oktavia', 'Putra',
    ];

    private const LAST_NAMES = [
        'Lestari', 'Pratama', 'Wulandari', 'Nugroho',
        'Maharani', 'Kurniawan', 'Safitri', 'Ramadhan',
    ];

    public function run(): void
    {
        $kasirId = User::query()->where('username', 'kasir')->value('id');
        $now = now(self::BUSINESS_TIMEZONE);
        $dayStart = $now->copy()->startOfDay();
        $slotStart = $dayStart->copy()->addMinute();
        $slotEnd = $now->lessThan($dayStart->copy()->addMinutes(2))
            ? $dayStart->copy()->addMinutes(2)
            : $now;
        $step = max(1, (int) floor(
            ($slotEnd->getTimestamp() - $slotStart->getTimestamp()) / 83
        ));

        $specs = $this->buildSpecs();

        foreach ($specs as $code => $spec) {
            $createdAt = $slotStart->copy()->addSeconds(($code - 173) * $step);
            $isPaid = $spec['status_bayar'] === 'lunas';
            $verifiedAt = $isPaid ? $createdAt->copy()->addMinutes(2) : null;

            $order = Order::query()->firstOrNew(['kode_pesanan' => 'YS-'.$this->padCode($code)]);

            $order->forceFill([
                'nama_pemesan' => $spec['nama_pemesan'],
                'tipe_pesanan' => $spec['tipe_pesanan'],
                'keterangan_lokasi' => $spec['tipe_pesanan'] === 'Makan di Tempat'
                    ? 'Meja '.((($code % 12) + 1))
                    : 'Ambil di kasir',
                'catatan_umum' => null,
                'metode_bayar' => $spec['metode_bayar'],
                'bukti_qris' => null,
                'total_harga' => $spec['total_harga'],
                'status_bayar' => $spec['status_bayar'],
                'status_pesanan' => $spec['status_pesanan'],
                'verified_at' => $verifiedAt?->utc()->format('Y-m-d H:i:s'),
                'verified_by' => $isPaid ? $kasirId : null,
                'created_at' => $createdAt->copy()->utc()->format('Y-m-d H:i:s'),
                'updated_at' => ($verifiedAt ?? $createdAt)->copy()->utc()->format('Y-m-d H:i:s'),
            ]);

            $order->save();
        }
    }

    private function buildSpecs(): array
    {
        $specs = [];

        $verified = [
            256 => ['Sabita Bunga', 'Makan di Tempat', 'qris', 50000, 'menunggu', 'baru'],
            255 => ['Budi Santoso', 'Take Away', 'tunai', 35000, 'menunggu', 'baru'],
            254 => ['Andi Wijaya', 'Makan di Tempat', 'qris', 72000, 'lunas', 'selesai'],
            253 => ['Rina Amalia', 'Take Away', 'qris', 18000, 'menunggu', 'baru'],
            252 => ['Hendra Saputra', 'Makan di Tempat', 'tunai', 45000, 'lunas', 'selesai'],
        ];

        foreach ($verified as $code => [$name, $type, $method, $total, $paymentStatus, $orderStatus]) {
            $specs[$code] = [
                'nama_pemesan' => $name,
                'tipe_pesanan' => $type,
                'metode_bayar' => $method,
                'total_harga' => $total,
                'status_bayar' => $paymentStatus,
                'status_pesanan' => $orderStatus,
            ];
        }

        $pendingQrisTotals = [30000, 45000, 27000, 60000, 22000, 52000, 36000, 40000, 28000, 65000];
        $pendingIndex = 0;

        for ($code = 251; $code >= 242; $code--) {
            $specs[$code] = [
                'nama_pemesan' => $this->customerName($code + 200),
                'tipe_pesanan' => $code % 2 === 0 ? 'Makan di Tempat' : 'Take Away',
                'metode_bayar' => 'qris',
                'total_harga' => $pendingQrisTotals[$pendingIndex++],
                'status_bayar' => 'menunggu',
                'status_pesanan' => 'baru',
            ];
        }

        for ($code = 241; $code >= 222; $code--) {
            $specs[$code] = [
                'nama_pemesan' => $this->customerName($code + 300),
                'tipe_pesanan' => $code % 2 === 0 ? 'Makan di Tempat' : 'Take Away',
                'metode_bayar' => 'qris',
                'total_harga' => 100000,
                'status_bayar' => 'lunas',
                'status_pesanan' => 'selesai',
            ];
        }

        for ($code = 221; $code >= 215; $code--) {
            $specs[$code] = [
                'nama_pemesan' => $this->customerName($code + 400),
                'tipe_pesanan' => $code % 2 === 0 ? 'Makan di Tempat' : 'Take Away',
                'metode_bayar' => 'qris',
                'total_harga' => 86000,
                'status_bayar' => 'lunas',
                'status_pesanan' => 'selesai',
            ];
        }

        for ($code = 214; $code >= 213; $code--) {
            $specs[$code] = [
                'nama_pemesan' => $this->customerName($code + 500),
                'tipe_pesanan' => $code % 2 === 0 ? 'Makan di Tempat' : 'Take Away',
                'metode_bayar' => 'qris',
                'total_harga' => 88000,
                'status_bayar' => 'lunas',
                'status_pesanan' => 'selesai',
            ];
        }

        for ($code = 212; $code >= 173; $code--) {
            $specs[$code] = [
                'nama_pemesan' => $this->customerName($code + 600),
                'tipe_pesanan' => $code % 2 === 0 ? 'Makan di Tempat' : 'Take Away',
                'metode_bayar' => 'tunai',
                'total_harga' => $code === 212 ? 40000 : 35000,
                'status_bayar' => 'lunas',
                'status_pesanan' => 'selesai',
            ];
        }

        ksort($specs);

        return $specs;
    }

    private function customerName(int $index): string
    {
        $first = self::FIRST_NAMES[$index % count(self::FIRST_NAMES)];
        $last = self::LAST_NAMES[intdiv($index, count(self::FIRST_NAMES)) % count(self::LAST_NAMES)];

        return $first.' '.$last;
    }

    private function padCode(int $code): string
    {
        return str_pad((string) $code, 6, '0', STR_PAD_LEFT);
    }
}
