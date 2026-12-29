<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class KasirController extends Controller
{
    private const TZ = 'Asia/Jakarta';

    public function stats(): JsonResponse
    {
        [$start, $end] = $this->todayRange();

        $pending = 0;

        $today = (int) Order::query()
            ->whereBetween('created_at', [$start, $end])
            ->where(function ($query) {
                $query->where('metode_bayar', 'tunai')
                    ->orWhere('status_bayar', 'lunas');
            })
            ->count();

        $cash = (int) Order::query()
            ->whereBetween('created_at', [$start, $end])
            ->where('metode_bayar', 'tunai')
            ->where('status_bayar', 'lunas')
            ->sum('total_harga');

        $qris = (int) Order::query()
            ->whereBetween('created_at', [$start, $end])
            ->where('metode_bayar', 'qris')
            ->where('status_bayar', 'lunas')
            ->sum('total_harga');

        return response()->json([
            'pending' => $pending,
            'today' => $today,
            'cash' => $cash,
            'qris' => $qris,
        ]);
    }

    public function orders(): JsonResponse
    {
        $orders = Order::query()
            ->with('items')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        return response()->json($orders->map(fn (Order $order) => $this->serializeOrder($order))->values()->all());
    }

    public function show(string $kode): JsonResponse
    {
        $order = Order::query()
            ->with('items')
            ->where('kode_pesanan', strtoupper(trim($kode)))
            ->first();

        if (! $order) {
            return response()->json(['message' => 'Pesanan tidak ditemukan.'], 404);
        }

        return response()->json(['data' => $this->serializeOrder($order)]);
    }

    public function update(Request $request, string $kode): JsonResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.menu_id' => ['required', 'integer', 'exists:menus,id'],
            'items.*.qty' => ['required', 'integer', 'min:1', 'max:999'],
            'items.*.price' => ['nullable', 'numeric', 'min:0'],
            'items.*.name' => ['nullable', 'string', 'max:255'],
            'items.*.nama_menu' => ['nullable', 'string', 'max:255'],
            'items.*.variant' => ['nullable', 'string', 'max:255'],
            'items.*.varian_label' => ['nullable', 'string', 'max:255'],
            'items.*.note' => ['nullable', 'string', 'max:150'],
            'items.*.catatan_item' => ['nullable', 'string', 'max:150'],
            'catatan_umum' => ['nullable', 'string', 'max:250'],
        ]);

        $order = Order::query()
            ->with('items')
            ->where('kode_pesanan', strtoupper(trim($kode)))
            ->first();

        if (! $order) {
            return response()->json(['message' => 'Pesanan tidak ditemukan.'], 404);
        }

        if ($order->status_bayar === 'lunas') {
            return response()->json([
                'message' => 'Pesanan sudah lunas. Perubahan item tidak dapat dilakukan.',
            ], 422);
        }

        $updated = DB::transaction(function () use ($order, $validated) {
            $locked = Order::query()->with('items')->whereKey($order->id)->lockForUpdate()->firstOrFail();
            $oldSubtotal = $locked->items->sum(fn ($item) => (int) $item->harga * (int) $item->qty);
            $serviceFee = $locked->items->isNotEmpty()
                ? max(0, (int) $locked->total_harga - $oldSubtotal)
                : 0;

            $menuIds = collect($validated['items'])->pluck('menu_id')->map(fn ($id) => (int) $id)->unique()->values();
            $menus = Menu::query()->with('varian')->whereIn('id', $menuIds)->get()->keyBy('id');

            $newItems = [];
            $subtotal = 0;

            foreach ($validated['items'] as $item) {
                $menu = $menus->get((int) $item['menu_id']);
                $qty = max(1, (int) $item['qty']);
                $price = array_key_exists('price', $item) && $item['price'] !== null
                    ? max(0, (int) round((float) $item['price']))
                    : (int) ($menu?->varian->min('harga') ?? 0);

                $subtotal += $price * $qty;

                $newItems[] = [
                    'menu_id' => (int) $item['menu_id'],
                    'nama_menu' => $item['nama_menu'] ?? $item['name'] ?? $menu?->nama ?? 'Menu',
                    'varian_label' => $item['varian_label'] ?? $item['variant'] ?? null,
                    'harga' => $price,
                    'qty' => $qty,
                    'catatan_item' => $item['catatan_item'] ?? $item['note'] ?? null,
                ];
            }

            $locked->items()->delete();
            foreach ($newItems as $newItem) {
                $locked->items()->create($newItem);
            }

            $locked->forceFill([
                'total_harga' => $subtotal + $serviceFee,
                'catatan_umum' => array_key_exists('catatan_umum', $validated)
                    ? $validated['catatan_umum']
                    : $locked->catatan_umum,
            ])->save();

            return $locked->fresh()->load('items');
        });

        return response()->json([
            'message' => 'Pesanan berhasil diperbarui.',
            'data' => $this->serializeOrder($updated),
        ]);
    }

    public function transactions(): JsonResponse
    {
        $orders = Order::query()
            ->with('items')
            ->where('status_bayar', 'lunas')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        $userIds = $orders->pluck('verified_by')
            ->filter(fn ($value) => $value !== null && ctype_digit((string) $value))
            ->map(fn ($value) => (int) $value)
            ->unique()
            ->values();

        $users = $userIds->isNotEmpty()
            ? User::query()->whereIn('id', $userIds)->pluck('name', 'id')
            : collect();

        return response()->json($orders->map(function (Order $order) use ($users) {
            $verifiedBy = $order->verified_by;
            $cashier = $verifiedBy === null || $verifiedBy === ''
                ? 'Kasir'
                : (ctype_digit((string) $verifiedBy)
                    ? ($users->get((int) $verifiedBy) ?? 'Kasir')
                    : (string) $verifiedBy);

            return [
                'id' => $order->id,
                'code' => $order->kode_pesanan,
                'at' => $order->created_at?->toIso8601String(),
                'verified_at' => $order->verified_at?->toIso8601String(),
                'total' => (int) $order->total_harga,
                'method' => $order->metode_bayar === 'qris' ? 'QRIS' : 'Tunai',
                'proof' => $order->bukti_qris ? url('storage/' . $order->bukti_qris) : null,
                'cashier' => $cashier,
                'name' => $order->nama_pemesan,
                'type' => $order->tipe_pesanan === 'Take Away' ? 'Bawa Pulang' : 'Makan di Tempat',
                'location' => $order->keterangan_lokasi,
                'note' => $order->catatan_umum,
                'items' => $order->items->map(fn ($item) => [
                    'menu_id' => $item->menu_id,
                    'nama_menu' => $item->nama_menu,
                    'varian_label' => $item->varian_label,
                    'harga' => (int) $item->harga,
                    'qty' => (int) $item->qty,
                    'subtotal' => (int) $item->harga * (int) $item->qty,
                    'catatan_item' => $item->catatan_item,
                ])->values()->all(),
            ];
        })->values()->all());
    }

    public function setStatus(Request $request, string $kode): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:lunas,ditolak,diproses,siap,selesai'],
        ]);

        $order = Order::query()->where('kode_pesanan', $kode)->firstOrFail();
        $status = $validated['status'];

        if (in_array($status, ['diproses', 'siap', 'selesai'], true)) {
            $order->forceFill(['status_pesanan' => $status])->save();

            return response()->json($this->serializeOrder($order->fresh()));
        }

        if ($order->status_bayar === 'lunas') {
            return response()->json(['message' => 'Pesanan ini sudah lunas.'], 422);
        }

        $user = $request->user();

        $order->forceFill([
            'status_bayar' => $status,
            'status_pesanan' => ($status === 'lunas' && $order->status_pesanan === 'baru')
                ? 'diproses'
                : $order->status_pesanan,
            'verified_at' => $status === 'lunas' ? now() : $order->verified_at,
            'verified_by' => $status === 'lunas' ? ($user?->name ?? $order->verified_by) : $order->verified_by,
        ])->save();

        return response()->json($this->serializeOrder($order->fresh()));
    }

    private function todayRange(): array
    {
        $start = now(self::TZ)->startOfDay()->utc();
        $end = now(self::TZ)->endOfDay()->utc();

        return [$start, $end];
    }

    private function serializeOrder(Order $order): array
    {
        $method = $order->metode_bayar === 'qris' ? 'QRIS' : 'Tunai';
        $type = $order->tipe_pesanan === 'Take Away' ? 'Bawa Pulang' : 'Makan di Tempat';

        if ($order->status_bayar === 'lunas') {
            $status = 'lunas';
        } elseif ($order->status_bayar === 'ditolak') {
            $status = 'ditolak';
        } elseif ($method === 'QRIS') {
            $status = 'verifikasi';
        } else {
            $status = 'bayar';
        }

        $items = $order->relationLoaded('items') ? $order->items : $order->items()->get();

        return [
            'code' => $order->kode_pesanan,
            'name' => $order->nama_pemesan,
            'type' => $type,
            'method' => $method,
            'total' => (int) $order->total_harga,
            'status' => $status,
            'status_pesanan' => $order->status_pesanan,
            'proof' => $order->bukti_qris ? url('storage/' . $order->bukti_qris) : null,
            'note' => $order->catatan_umum,
            'location' => $order->keterangan_lokasi,
            'created_at' => $order->created_at?->toIso8601String(),
            'items' => $items->map(fn ($item) => [
                'id' => $item->id,
                'menu_id' => $item->menu_id,
                'nama_menu' => $item->nama_menu,
                'varian_label' => $item->varian_label,
                'harga' => (int) $item->harga,
                'qty' => (int) $item->qty,
                'subtotal' => (int) $item->harga * (int) $item->qty,
                'catatan_item' => $item->catatan_item,
            ])->values()->all(),
        ];
    }
}
