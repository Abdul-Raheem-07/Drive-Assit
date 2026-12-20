<?php

namespace App\Services;

use App\Models\User;
use App\Notifications\DriveAssistNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthService
{
    public function register(array $attributes): array
    {
        return DB::transaction(function () use ($attributes): array {
            $role = $attributes['role'] ?? User::ROLE_CUSTOMER;

            $user = User::create([
                'name' => $attributes['name'],
                'email' => $attributes['email'],
                'phone' => $attributes['phone'],
                'role' => $role,
                'password' => $attributes['password'],
            ]);

            if ($role === User::ROLE_PROVIDER) {
                $user->providerProfile()->create([
                    'business_name' => $attributes['business_name'],
                    'service_category' => $attributes['service_category'],
                    'description' => $attributes['description'] ?? null,
                    'address' => $attributes['address'],
                    'approval_status' => 'pending',
                ]);
                User::query()->where('role', User::ROLE_ADMIN)->where('is_active', true)->get()
                    ->each(fn (User $admin) => $admin->notify(new DriveAssistNotification(
                        'provider.registration',
                        'Provider awaiting review',
                        "{$user->name} registered a provider account.",
                        ['provider_user_id' => $user->id],
                        '/admin/providers',
                    )));
            }

            return $this->issueToken($user);
        });
    }

    public function authenticate(string $email, string $password): ?array
    {
        $user = User::query()->where('email', Str::lower($email))->first();

        if (! $user || ! $user->is_active || ! Hash::check($password, $user->password)) {
            return null;
        }

        return $this->issueToken($user);
    }

    private function issueToken(User $user): array
    {
        return [
            'user' => $user->load('providerProfile'),
            'token' => $user->createToken(config('app.name', 'Drive Assist'))->plainTextToken,
        ];
    }
}
