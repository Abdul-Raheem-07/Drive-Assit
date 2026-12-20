<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $admin = config('admin.seed');

        if (in_array(null, $admin, true) || in_array('', $admin, true)) {
            throw new RuntimeException('Set ADMIN_SEED_NAME, ADMIN_SEED_EMAIL, ADMIN_SEED_PHONE, and ADMIN_SEED_PASSWORD in .env before seeding an admin.');
        }

        if (! filter_var($admin['email'], FILTER_VALIDATE_EMAIL) || strlen($admin['password']) < 12) {
            throw new RuntimeException('The admin seed email must be valid and the password must contain at least 12 characters.');
        }

        User::query()->updateOrCreate(
            ['email' => Str::lower($admin['email'])],
            [
                'name' => $admin['name'],
                'phone' => $admin['phone'],
                'password' => Hash::make($admin['password']),
                'role' => User::ROLE_ADMIN,
            ]
        );
    }
}
