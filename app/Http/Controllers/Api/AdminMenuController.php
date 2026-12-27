<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\MenuVarian;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Throwable;

class AdminMenuController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $this->normalizeInput($request);

        $validated = $request->validate([
            'kategori_id' => ['required', 'integer', 'exists:kategoris,id'],
            'nama' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string'],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'stok' => ['nullable', 'integer', 'min:0'],
            'satuan' => ['nullable', 'string', 'max:255'],
            'is_aktif' => ['nullable', 'boolean'],
            'is_favorit' => ['nullable', 'boolean'],
            'varian' => ['required', 'array', 'min:1'],
            'varian.*.label' => ['required', 'string', 'max:255'],
            'varian.*.harga' => ['required', 'integer', 'min:0'],
        ]);

        $fotoPath = null;

        if ($request->hasFile('foto')) {
            $fotoPath = $request->file('foto')->store('menus', 'public');
        }

        try {
            $menu = DB::transaction(function () use ($validated, $fotoPath) {
                $menu = Menu::create([
                    'kategori_id' => $validated['kategori_id'],
                    'nama' => $validated['nama'],
                    'deskripsi' => $validated['deskripsi'] ?? null,
                    'foto' => $fotoPath,
                    'stok' => $validated['stok'] ?? 0,
                    'satuan' => $validated['satuan'] ?? 'porsi',
                    'is_aktif' => $validated['is_aktif'] ?? true,
                    'is_favorit' => $validated['is_favorit'] ?? false,
                ]);

                foreach ($validated['varian'] as $varian) {
                    $menu->varian()->create([
                        'label' => $varian['label'],
                        'harga' => (int) $varian['harga'],
                    ]);
                }

                return $menu;
            });
        } catch (Throwable $exception) {
            if ($fotoPath !== null) {
                Storage::disk('public')->delete($fotoPath);
            }

            throw $exception;
        }

        return response()->json([
            'message' => 'Menu berhasil ditambahkan.',
            'data' => $this->serializeMenu($menu->load('varian')),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $menu = Menu::with('varian')->find($id);

        if (! $menu) {
            return response()->json([
                'message' => 'Menu tidak ditemukan.',
            ], 404);
        }

        $this->normalizeInput($request);

        $validated = $request->validate([
            'kategori_id' => ['sometimes', 'required', 'integer', 'exists:kategoris,id'],
            'nama' => ['sometimes', 'required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string'],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'stok' => ['sometimes', 'integer', 'min:0'],
            'satuan' => ['nullable', 'string', 'max:255'],
            'is_aktif' => ['sometimes', 'boolean'],
            'is_favorit' => ['sometimes', 'boolean'],
            'varian' => ['sometimes', 'array', 'min:1'],
            'varian.*.id' => [
                'nullable',
                'integer',
                Rule::exists('menu_varians', 'id')->where('menu_id', $menu->id),
            ],
            'varian.*.label' => ['required', 'string', 'max:255'],
            'varian.*.harga' => ['required', 'integer', 'min:0'],
        ]);

        $newFotoPath = null;

        if ($request->hasFile('foto')) {
            $newFotoPath = $request->file('foto')->store('menus', 'public');
        }

        $oldFotoPath = $menu->foto;

        try {
            DB::transaction(function () use ($menu, $validated, $newFotoPath) {
                $data = [];

                foreach (['kategori_id', 'nama', 'deskripsi', 'stok', 'satuan', 'is_aktif', 'is_favorit'] as $attribute) {
                    if (array_key_exists($attribute, $validated)) {
                        $data[$attribute] = $validated[$attribute];
                    }
                }

                if ($newFotoPath !== null) {
                    $data['foto'] = $newFotoPath;
                }

                $menu->update($data);

                if (array_key_exists('varian', $validated)) {
                    $keptIds = [];

                    foreach ($validated['varian'] as $varianData) {
                        if (! empty($varianData['id'])) {
                            $varian = $menu->varian()->whereKey($varianData['id'])->first();

                            if ($varian) {
                                $varian->update([
                                    'label' => $varianData['label'],
                                    'harga' => (int) $varianData['harga'],
                                ]);

                                $keptIds[] = $varian->id;
                            }
                        } else {
                            $varian = $menu->varian()->create([
                                'label' => $varianData['label'],
                                'harga' => (int) $varianData['harga'],
                            ]);

                            $keptIds[] = $varian->id;
                        }
                    }

                    $menu->varian()->whereNotIn('id', $keptIds)->delete();
                }
            });
        } catch (Throwable $exception) {
            if ($newFotoPath !== null) {
                Storage::disk('public')->delete($newFotoPath);
            }

            throw $exception;
        }

        if ($newFotoPath !== null && $oldFotoPath !== null && $oldFotoPath !== $newFotoPath) {
            Storage::disk('public')->delete($oldFotoPath);
        }

        return response()->json([
            'message' => 'Menu berhasil diperbarui.',
            'data' => $this->serializeMenu($menu->fresh()->load('varian')),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $menu = Menu::find($id);

        if (! $menu) {
            return response()->json([
                'message' => 'Menu tidak ditemukan.',
            ], 404);
        }

        $fotoPath = $menu->foto;
        $menu->delete();

        if ($fotoPath !== null) {
            Storage::disk('public')->delete($fotoPath);
        }

        return response()->json([
            'message' => 'Menu berhasil dihapus.',
        ]);
    }

    private function normalizeInput(Request $request): void
    {
        if (! $request->filled('varian') && $request->filled('menu_varians')) {
            $request->merge(['varian' => $request->input('menu_varians')]);
        }

        if (is_string($request->input('varian'))) {
            $decoded = json_decode($request->input('varian'), true);

            if (is_array($decoded)) {
                $request->merge(['varian' => $decoded]);
            }
        }

        foreach (['is_aktif', 'is_favorit'] as $flag) {
            if (is_string($request->input($flag))) {
                $value = strtolower(trim($request->input($flag)));

                if (in_array($value, ['true', 'false'], true)) {
                    $request->merge([$flag => $value === 'true']);
                }
            }
        }
    }

    private function serializeMenu(Menu $menu): array
    {
        return [
            'id' => $menu->id,
            'kategori_id' => $menu->kategori_id,
            'nama' => $menu->nama,
            'deskripsi' => $menu->deskripsi,
            'foto' => $menu->foto,
            'foto_url' => $menu->foto ? asset('storage/'.$menu->foto) : null,
            'stok' => $menu->stok,
            'satuan' => $menu->satuan,
            'is_aktif' => $menu->is_aktif,
            'is_favorit' => $menu->is_favorit,
            'varian' => $menu->varian->map(fn (MenuVarian $varian) => [
                'id' => $varian->id,
                'menu_id' => $varian->menu_id,
                'label' => $varian->label,
                'harga' => $varian->harga,
            ])->values()->all(),
            'created_at' => $menu->created_at,
            'updated_at' => $menu->updated_at,
        ];
    }
}
