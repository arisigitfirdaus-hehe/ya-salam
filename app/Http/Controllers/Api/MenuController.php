<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Kategori;
use App\Models\Menu;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MenuController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $kategoriId = $request->query('kategori_id');

        $kategoris = Kategori::query()
            ->when($kategoriId, fn (Builder $query) => $query->whereKey($kategoriId))
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->whereHas('menus', function (Builder $menuQuery) use ($search) {
                    $menuQuery->where('is_aktif', true)
                        ->where('nama', 'like', "%{$search}%");
                });
            })
            ->with(['menus' => function (HasMany $query) use ($search) {
                $query->where('is_aktif', true)
                    ->when($search !== '', fn (Builder $menuQuery) => $menuQuery->where('nama', 'like', "%{$search}%"))
                    ->with('varian')
                    ->orderBy('id');
            }])
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $kategoris,
        ]);
    }

    public function setStock(Request $request, Menu $menu): JsonResponse
    {
        $validated = $request->validate([
            'stock' => ['required', 'integer', 'min:0'],
        ]);

        $menu->update(['stok' => (int) $validated['stock']]);

        return response()->json([
            'message' => 'Stok menu berhasil diperbarui.',
            'data' => [
                'id' => $menu->id,
                'stock' => (int) $menu->stok,
            ],
        ]);
    }
}
