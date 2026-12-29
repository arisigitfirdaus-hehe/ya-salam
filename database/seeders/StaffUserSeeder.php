<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class StaffUserSeeder extends Seeder
{
    public function run(): void
    {
        $accounts = [
            [
                'name' => 'Ahmad',
                'username' => 'kasir',
                'email' => 'kasir@yasalam.com',
                'role' => 'kasir',
                'password' => 'password123',
            ],
            [
                'name' => 'Dapur YA SALAM',
                'username' => 'dapur',
                'email' => 'dapur@yasalam.test',
                'role' => 'dapur',
                'password' => 'password',
            ],
            [
                'name' => 'Admin YA SALAM',
                'username' => 'admin',
                'email' => 'admin@yasalam.test',
                'role' => 'admin',
                'password' => 'password',
            ],
        ];

        foreach ($accounts as $account) {
            $user = User::query()
                ->where('username', $account['username'])
                ->first()
                ?? User::query()
                    ->where('email', $account['email'])
                    ->first()
                ?? new User();

            $user->fill($account);
            $user->save();
        }
    }
}
