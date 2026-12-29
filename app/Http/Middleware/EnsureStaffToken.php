<?php

namespace App\Http\Middleware;

use App\Models\StaffToken;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureStaffToken
{
    private const STAFF_ROLES = ['kasir', 'dapur', 'admin'];

    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $bearer = $request->bearerToken();

        if (! $bearer) {
            return $this->unauthorized('Token autentikasi wajib disertakan.');
        }

        $staffToken = StaffToken::query()
            ->with('user')
            ->where('token_hash', hash('sha256', $bearer))
            ->first();

        if (! $staffToken || ! $staffToken->user) {
            return $this->unauthorized('Sesi login tidak valid. Silakan masuk kembali.');
        }

        if ($staffToken->expires_at && $staffToken->expires_at->isPast()) {
            $staffToken->delete();

            return $this->unauthorized('Sesi login telah berakhir. Silakan masuk kembali.');
        }

        $user = $staffToken->user;
        $role = strtolower((string) $user->role);

        if (! in_array($role, self::STAFF_ROLES, true)) {
            return response()->json([
                'message' => 'Akun ini tidak memiliki akses ke Portal Staf.',
            ], 403);
        }

        $allowedRoles = $roles ? array_map('strtolower', $roles) : self::STAFF_ROLES;

        if (! in_array($role, $allowedRoles, true)) {
            return response()->json([
                'message' => 'Anda tidak memiliki akses untuk tindakan ini.',
            ], 403);
        }

        $request->setUserResolver(fn () => $user);

        return $next($request);
    }

    private function unauthorized(string $message): Response
    {
        return response()->json([
            'message' => $message,
        ], 401);
    }
}
