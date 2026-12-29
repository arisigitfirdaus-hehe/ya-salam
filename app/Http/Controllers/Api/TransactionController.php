<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'string'],
            'method' => ['required', 'string', 'in:QRIS,Tunai'],
            'paid' => ['required', 'numeric', 'min:0'],
            'proof' => ['nullable', 'file', 'image', 'max:2048'],
        ]);

        $items = json_decode($validated['items'], true);
        if (! is_array($items) || count($items) === 0) {
            return response()->json(['message' => 'Items transaksi tidak valid.'], 422);
        }

        $method = strtolower((string) $validated['method']);
        $statusBayar = $method === 'qris' ? 'menunggu' : 'lunas';

        $total = 0;
        $orderItems = [];
        foreach ($items as $item) {
            $menuId = (int) ($item['menu_id'] ?? 0);
            $qty = max(1, (int) ($item['qty'] ?? 1));
            $note = $item['note'] ?? null;

            $menu = Menu::find($menuId);
            if (! $menu) {
                continue;
            }

            $varian = $menu->varian->first();
            $price = (int) ($varian?->harga ?? 0);
            $total += $price * $qty;

            $orderItems[] = [
                'menu_id' => $menuId,
                'nama_menu' => $menu->nama,
                'harga' => $price,
                'qty' => $qty,
                'catatan_item' => $note,
            ];
        }

        if ($total === 0) {
            $total = (int) $validated['paid'];
        }

        $nextId = (int) (Order::query()->max('id') ?? 0) + 1;
        $kode = 'YS-' . str_pad((string) $nextId, 4, '0', STR_PAD_LEFT);

        $proofPath = null;
        if ($request->hasFile('proof')) {
            $proofPath = $request->file('proof')->store('bukti_qris', 'public');
        }

        $isPaid = $statusBayar === 'lunas';
        $cashier = $request->user()?->name ?? 'Kasir';

        $order = Order::create([
            'kode_pesanan' => $kode,
            'nama_pemesan' => 'Pelanggan Walk-in',
            'tipe_pesanan' => 'Makan di Tempat',
            'keterangan_lokasi' => null,
            'catatan_umum' => null,
            'metode_bayar' => $method,
            'bukti_qris' => $proofPath,
            'total_harga' => $total,
            'status_bayar' => $statusBayar,
            'status_pesanan' => 'baru',
            'verified_at' => $isPaid ? now() : null,
            'verified_by' => $isPaid ? $cashier : null,
        ]);

        foreach ($orderItems as $orderItem) {
            OrderItem::create(array_merge(['order_id' => $order->id], $orderItem));
        }

        // Kurangi stok menu yang terjual
        foreach ($items as $item) {
            $menu = Menu::find((int) ($item['menu_id'] ?? 0));
            if ($menu) {
                $menu->decrement('stok', max(1, (int) ($item['qty'] ?? 1)));
            }
        }

        return response()->json([
            'id' => $order->id,
            'code' => $order->kode_pesanan,
            'name' => $order->nama_pemesan,
            'type' => 'Makan di Tempat',
            'method' => $order->metode_bayar === 'qris' ? 'QRIS' : 'Tunai',
            'total' => (int) $order->total_harga,
            'status' => $statusBayar === 'lunas' ? 'lunas' : 'verifikasi',
            'proof' => $proofPath ? url('storage/' . $proofPath) : null,
        ], 201);
    }
}
