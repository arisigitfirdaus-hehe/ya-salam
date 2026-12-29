# AGENTS.md - Aturan Proyek YA SALAM

- Jangan hapus `routes/api.php`; pertahankan route API yang sudah ada.
- Respons menu `/api/menus` mengikuti standar field: `id`, `name`, `price` (number), `stock` (number), `category`, `image`.
- Di React selalu validasi array dengan `Array.isArray(...)` dan konversi angka dengan `Number(...)` agar tidak muncul `NaN`.
- Sidebar dashboard staf memakai class `.ks.collapsed`; lebar sidebar diatur lewat CSS variable `--sidebar-width` (256px saat terbuka, 72px saat collapsed).
- Setelah mengubah frontend, jalankan `npm run build` di folder `frontend`.
