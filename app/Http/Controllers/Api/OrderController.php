<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Menu;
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
        $rawType = $request->input('tipe_pesanan')
            ?? $request->input('jenis_pesanan')
            ?? $request->input('order_type')
            ?? $request->input('type')
            ?? 'Makan di Tempat';
        $typeLower = strtolower(trim((string) $rawType));
        $tipePesanan = (str_contains($typeLower, 'take') || str_contains($typeLower, 'bawa'))
            ? 'Take Away'
            : 'Makan di Tempat';

        $rawMethod = $request->input('metode_bayar')
            ?? $request->input('payment')
            ?? $request->input('payment_method')
            ?? 'qris';
        $methodLower = strtolower(trim((string) $rawMethod));
        $metodeBayar = in_array($methodLower, ['tunai', 'cash'], true) ? 'tunai' : 'qris';

        $lokasi = $request->input('keterangan_lokasi')
            ?? $request->input('nomor_meja')
            ?? $request->input('table_number')
            ?? $request->input('table');

        $catatan = $request->input('catatan_umum')
            ?? $request->input('catatan')
            ?? $request->input('note');

        $itemsInput = $request->input('items');
        if (is_array($itemsInput)) {
            $itemsInput = array_map(function ($item) {
                if (! is_array($item)) {
                    return $item;
                }

                $item['menu_id'] = $item['menu_id'] ?? $item['menuId'] ?? $item['id'] ?? null;
                $item['qty'] = $item['qty'] ?? $item['quantity'] ?? $item['jumlah'] ?? null;
                $item['price'] = $item['price'] ?? $item['harga'] ?? null;
                $item['nama_menu'] = $item['nama_menu'] ?? $item['name'] ?? $item['nama'] ?? null;
                $item['catatan_item'] = $item['catatan_item'] ?? $item['catatan'] ?? $item['note'] ?? null;
                $item['varian_label'] = $item['varian_label'] ?? $item['variant'] ?? $item['varian'] ?? null;

                return $item;
            }, $itemsInput);
        }

        $request->merge([
            'nama_pemesan' => $request->input('nama_pemesan')
                ?? $request->input('nama_pelanggan')
                ?? $request->input('customer_name')
                ?? $request->input('name'),
            'tipe_pesanan' => $tipePesanan,
            'keterangan_lokasi' => is_scalar($lokasi) && (string) $lokasi !== '' ? (string) $lokasi : null,
            'catatan_umum' => $catatan,
            'metode_bayar' => $metodeBayar,
            'total' => $request->input('total') ?? $request->input('total_harga') ?? $request->input('grand_total'),
            'items' => $itemsInput,
        ]);

        $validated = $request->validate([
            'nama_pemesan' => ['required', 'string', 'max:255'],
            'tipe_pesanan' => ['required', 'in:Makan di Tempat,Take Away'],
            'keterangan_lokasi' => ['nullable', 'string', 'max:255'],
            'catatan_umum' => ['nullable', 'string', 'max:250'],
            'metode_bayar' => ['required', 'in:qris,tunai'],
            'bukti_qris' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'total' => ['nullable', 'numeric', 'min:0'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.menu_id' => ['required', 'integer', 'exists:menus,id'],
            'items.*.qty' => ['required', 'integer', 'min:1'],
            'items.*.price' => ['nullable', 'numeric', 'min:0'],
            'items.*.harga' => ['nullable', 'numeric', 'min:0'],
            'items.*.nama_menu' => ['nullable', 'string', 'max:255'],
            'items.*.name' => ['nullable', 'string', 'max:255'],
            'items.*.varian_label' => ['nullable', 'string', 'max:255'],
            'items.*.variant' => ['nullable', 'string', 'max:255'],
            'items.*.catatan_item' => ['nullable', 'string', 'max:150'],
            'items.*.note' => ['nullable', 'string', 'max:150'],
        ]);

        $buktiQrisPath = null;

        if ($validated['metode_bayar'] === 'qris' && $request->hasFile('bukti_qris')) {
            $buktiQrisPath = $request->file('bukti_qris')->store('bukti_qris', 'public');
        }

        $menus = Menu::query()
            ->with('varian')
            ->whereIn('id', collect($validated['items'])->pluck('menu_id')->unique())
            ->get()
            ->keyBy('id');

        $items = [];
        $calculatedTotal = 0;

        foreach ($validated['items'] as $item) {
            $menu = $menus->get((int) $item['menu_id']);
            $qty = max(1, (int) $item['qty']);
            $rawPrice = $item['price'] ?? $item['harga'] ?? null;
            $price = $rawPrice !== null
                ? max(0, (int) round((float) $rawPrice))
                : (int) ($menu?->varian->min('harga') ?? 0);

            $calculatedTotal += $price * $qty;

            $items[] = [
                'menu_id' => (int) $item['menu_id'],
                'nama_menu' => $item['nama_menu'] ?? $item['name'] ?? $menu?->nama ?? 'Menu',
                'varian_label' => $item['varian_label'] ?? $item['variant'] ?? null,
                'harga' => $price,
                'qty' => $qty,
                'catatan_item' => $item['catatan_item'] ?? $item['note'] ?? null,
            ];
        }

        $totalHarga = array_key_exists('total', $validated) && $validated['total'] !== null
            ? max(0, (int) round((float) $validated['total']))
            : $calculatedTotal;

        try {
            $order = DB::transaction(function () use ($validated, $buktiQrisPath, $totalHarga, $items) {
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

                foreach ($items as $item) {
                    $order->items()->create($item);
                }

                return $order;
            });
        } catch (Throwable $exception) {
            if ($buktiQrisPath !== null) {
                Storage::disk('public')->delete($buktiQrisPath);
            }

            throw $exception;
        }

        $serialized = $this->serializeOrder($order->load('items'));

        return response()->json([
            'message' => 'Pesanan berhasil dibuat.',
            'kode_pesanan' => $order->kode_pesanan,
            'order_code' => $order->kode_pesanan,
            'data' => $serialized,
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

    public function pay(string $kode): JsonResponse
    {
        $order = $this->findOrderByKode($kode);

        if (! $order) {
            return response()->json([
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        if ($order->metode_bayar !== 'qris') {
            return response()->json([
                'message' => 'Pesanan tunai dibayar langsung di kasir.',
            ], 422);
        }

        if ($order->status_bayar === 'ditolak') {
            return response()->json([
                'message' => 'Pesanan ini sudah ditolak.',
            ], 422);
        }

        if ($order->status_bayar !== 'lunas') {
            $order->forceFill([
                'status_bayar' => 'lunas',
                'status_pesanan' => $order->status_pesanan === 'baru'
                    ? 'diproses'
                    : $order->status_pesanan,
                'verified_at' => now(),
                'verified_by' => null,
            ])->save();
        }

        return response()->json([
            'message' => 'Pembayaran berhasil dikonfirmasi.',
            'data' => $this->serializeOrder($order->fresh()->load('items')),
        ]);
    }

    public function verify(Request $request, string $order): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['nullable', 'string', 'in:lunas,ditolak'],
        ]);

        $status = $validated['status'] ?? 'lunas';
        $user = $request->user();

        $orderModel = ctype_digit($order)
            ? Order::query()->find($order)
            : Order::query()->where('kode_pesanan', strtoupper(trim($order)))->first();

        if (! $orderModel) {
            return response()->json(['message' => 'Pesanan tidak ditemukan.'], 404);
        }

        $orderModel->forceFill([
            'status_bayar' => $status,
            'status_pesanan' => ($status === 'lunas' && $orderModel->status_pesanan === 'baru')
                ? 'diproses'
                : $orderModel->status_pesanan,
            'verified_at' => $status === 'lunas' ? now() : $orderModel->verified_at,
            'verified_by' => $status === 'lunas' ? $user?->id : $orderModel->verified_by,
        ])->save();

        return response()->json([
            'message' => 'Pembayaran berhasil diverifikasi.',
            'data' => $this->serializeOrder($orderModel->fresh()->load('items')),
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
            'total_harga' => (int) $order->total_harga,
            'total' => (int) $order->total_harga,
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
