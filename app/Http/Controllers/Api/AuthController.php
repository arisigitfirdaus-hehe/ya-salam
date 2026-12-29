<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StaffToken;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    private const STAFF_ROLES = ['kasir', 'dapur', 'admin'];

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'login' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string'],
        ], [
            'login.required' => 'Username atau email wajib diisi.',
            'password.required' => 'Kata sandi wajib diisi.',
        ]);

        $identifier = trim($credentials['login']);

        $user = User::query()
            ->where('email', $identifier)
            ->orWhere('username', $identifier)
            ->orWhere('name', $identifier)
            ->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'message' => 'Username/email atau kata sandi salah.',
            ], 401);
        }

        $role = strtolower((string) $user->role);

        if (! in_array($role, self::STAFF_ROLES, true)) {
            return response()->json([
                'message' => 'Akun ini tidak memiliki akses ke Portal Staf.',
            ], 403);
        }

        $remember = $request->boolean('remember');
        $expiresAt = $remember ? now()->addDays(30) : now()->addHours(12);
        $plainToken = Str::random(64);

        StaffToken::query()
            ->where('user_id', $user->id)
            ->whereNotNull('expires_at')
            ->where('expires_at', '<', now())
            ->delete();

        StaffToken::create([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $plainToken),
            'expires_at' => $expiresAt,
        ]);

        return response()->json([
            'message' => 'Login berhasil.',
            'token' => $plainToken,
            'token_type' => 'Bearer',
            'expires_at' => $expiresAt->toIso8601String(),
            'role' => $role,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'role' => $role,
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $bearer = $request->bearerToken();

        if ($bearer) {
            StaffToken::query()
                ->where('token_hash', hash('sha256', $bearer))
                ->delete();
        }

        return response()->json([
            'message' => 'Logout berhasil.',
        ]);
    }
}
