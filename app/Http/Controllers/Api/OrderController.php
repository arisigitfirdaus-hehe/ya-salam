<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

class OrderController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama_pemesan' => ['required', 'string', 'max:255'],
            'tipe_pesanan' => ['required', 'in:Makan di Tempat,Take Away'],
            'keterangan_lokasi' => ['nullable', 'string', 'max:255'],
            'catatan_umum' => ['nullable', 'string', 'max:250'],
            'metode_bayar' => ['required', 'in:qris,tunai'],
            'bukti_qris' => ['nullable', 'required_if:metode_bayar,qris', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.menu_id' => ['required', 'integer', 'exists:menus,id'],
            'items.*.nama_menu' => ['required', 'string', 'max:255'],
            'items.*.varian_label' => ['nullable', 'string', 'max:255'],
            'items.*.harga' => ['required', 'integer', 'min:0'],
            'items.*.qty' => ['required', 'integer', 'min:1'],
            'items.*.catatan_item' => ['nullable', 'string', 'max:150'],
        ]);

        $buktiQrisPath = null;

        if ($validated['metode_bayar'] === 'qris' && $request->hasFile('bukti_qris')) {
            $buktiQrisPath = $request->file('bukti_qris')->store('bukti_qris', 'public');
        }

        $totalHarga = collect($validated['items'])->sum(
            fn (array $item) => (int) $item['harga'] * (int) $item['qty']
        );

        try {
            $order = DB::transaction(function () use ($validated, $buktiQrisPath, $totalHarga) {
                $order = Order::create([
                    'kode_pesanan' => $this->generateKodePesanan(),
                    'nama_pemesan' => $validated['nama_pemesan'],
                    'tipe_pesanan' => $validated['tipe_pesanan'],
                    'keterangan_lokasi' => $validated['keterangan_lokasi'] ?? null,
                    'catatan_umum' => $validated['catatan_umum'] ?? null,
                    'metode_bayar' => $validated['metode_bayar'],
                    'bukti_qris' => $buktiQrisPath,
                    'total_harga' => $totalHarga,
                    'status_bayar' => 'menunggu',
                    'status_pesanan' => 'baru',
                ]);

                foreach ($validated['items'] as $item) {
                    $order->items()->create([
                        'menu_id' => $item['menu_id'],
                        'nama_menu' => $item['nama_menu'],
                        'varian_label' => $item['varian_label'] ?? null,
                        'harga' => (int) $item['harga'],
                        'qty' => (int) $item['qty'],
                        'catatan_item' => $item['catatan_item'] ?? null,
                    ]);
                }

                return $order;
            });
        } catch (Throwable $exception) {
            if ($buktiQrisPath !== null) {
                Storage::disk('public')->delete($buktiQrisPath);
            }

            throw $exception;
        }

        return response()->json([
            'message' => 'Pesanan berhasil dibuat.',
            'data' => $this->serializeOrder($order->load('items')),
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status_pesanan' => ['nullable', 'in:baru,diproses,siap,selesai,dibatalkan'],
            'status_bayar' => ['nullable', 'in:menunggu,lunas,ditolak'],
        ]);

        $orders = Order::query()
            ->with('items')
            ->when($validated['status_pesanan'] ?? null, fn ($query, $status) => $query->where('status_pesanan', $status))
            ->when($validated['status_bayar'] ?? null, fn ($query, $status) => $query->where('status_bayar', $status))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'data' => $orders->map(fn (Order $order) => $this->serializeOrder($order))->values(),
        ]);
    }

    public function show(string $kode): JsonResponse
    {
        $order = $this->findOrderByKode($kode);

        if (! $order) {
            return response()->json([
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'data' => $this->serializeOrder($order),
        ]);
    }

    public function updateBayar(Request $request, string $kode): JsonResponse
    {
        $validated = $request->validate([
            'status_bayar' => ['required', 'in:lunas,ditolak'],
            'verified_by' => ['nullable', 'string', 'max:255'],
        ]);

        $order = $this->findOrderByKode($kode);

        if (! $order) {
            return response()->json([
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        $order->update([
            'status_bayar' => $validated['status_bayar'],
            'verified_at' => now(),
            'verified_by' => $validated['verified_by'] ?? 'Kasir',
        ]);

        return response()->json([
            'message' => 'Status pembayaran berhasil diperbarui.',
            'data' => $this->serializeOrder($order),
        ]);
    }

    public function updateStatus(Request $request, string $kode): JsonResponse
    {
        $validated = $request->validate([
            'status_pesanan' => ['required', 'in:baru,diproses,siap,selesai,dibatalkan'],
        ]);

        $order = $this->findOrderByKode($kode);

        if (! $order) {
            return response()->json([
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        $order->update([
            'status_pesanan' => $validated['status_pesanan'],
        ]);

        return response()->json([
            'message' => 'Status pesanan berhasil diperbarui.',
            'data' => $this->serializeOrder($order),
        ]);
    }

    private function findOrderByKode(string $kode): ?Order
    {
        return Order::with('items')
            ->where('kode_pesanan', strtoupper(trim($kode)))
            ->first();
    }

    private function generateKodePesanan(): string
    {
        $lastNumber = Order::query()
            ->where('kode_pesanan', 'like', 'YS-%')
            ->lockForUpdate()
            ->pluck('kode_pesanan')
            ->map(function (string $kode) {
                $nomor = substr($kode, 3);

                return ctype_digit($nomor) ? (int) $nomor : 0;
            })
            ->max();

        return 'YS-'.max(101, ((int) $lastNumber) + 1);
    }

    private function serializeOrder(Order $order): array
    {
        return [
            'id' => $order->id,
            'kode_pesanan' => $order->kode_pesanan,
            'nama_pemesan' => $order->nama_pemesan,
            'tipe_pesanan' => $order->tipe_pesanan,
            'keterangan_lokasi' => $order->keterangan_lokasi,
            'catatan_umum' => $order->catatan_umum,
            'metode_bayar' => $order->metode_bayar,
            'bukti_qris' => $order->bukti_qris,
            'bukti_qris_url' => $order->bukti_qris
                ? asset('storage/'.$order->bukti_qris)
                : null,
            'total_harga' => $order->total_harga,
            'status_bayar' => $order->status_bayar,
            'status_pesanan' => $order->status_pesanan,
            'verified_at' => $order->verified_at,
            'verified_by' => $order->verified_by,
            'created_at' => $order->created_at,
            'updated_at' => $order->updated_at,
            'items' => $order->items->map(fn ($item) => [
                'id' => $item->id,
                'menu_id' => $item->menu_id,
                'nama_menu' => $item->nama_menu,
                'varian_label' => $item->varian_label,
                'harga' => $item->harga,
                'qty' => $item->qty,
                'subtotal' => $item->harga * $item->qty,
                'catatan_item' => $item->catatan_item,
            ])->values()->all(),
        ];
    }
}
