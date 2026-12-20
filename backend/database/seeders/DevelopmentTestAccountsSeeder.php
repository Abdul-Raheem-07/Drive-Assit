<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;

class DevelopmentTestAccountsSeeder extends Seeder
{
    private const PROVIDER_CATEGORIES = [
        'repair',
        'towing',
        'ev-charging',
        'tyres',
        'inspection',
        'detailing',
        'other',
    ];

    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('Development test accounts can only be seeded in local or testing environments.');
        }

        if (app()->environment('local') && DB::connection()->getDatabaseName() !== 'drive_assist') {
            throw new RuntimeException('Development test accounts may only be seeded into the drive_assist database.');
        }

        $accounts = config('admin.test_accounts');
        $this->validateConfiguration($accounts);

        $emails = array_map(
            static fn (array $account): string => Str::lower(trim($account['email'])),
            $accounts,
        );

        if (count(array_unique($emails)) !== count($emails)) {
            throw new RuntimeException('Each development test account must use a distinct email address.');
        }

        DB::transaction(function () use ($accounts, $emails): void {
            foreach ($accounts as $role => $account) {
                $email = $emails[$role];
                $user = User::query()->where('email', $email)->lockForUpdate()->first();

                if ($user) {
                    $this->assertExistingAccountIsUsable($user, $role, $account['password']);
                    $this->command?->info("Skipped existing {$role} account (user ID {$user->id}).");

                    continue;
                }

                $user = new User([
                    'name' => $account['name'],
                    'email' => $email,
                    'phone' => $account['phone'],
                    'password' => Hash::make($account['password']),
                    'role' => $role,
                ]);
                $user->is_active = true;
                $user->save();

                if ($role === User::ROLE_PROVIDER) {
                    $user->providerProfile()->create([
                        'business_name' => $account['business_name'],
                        'service_category' => $account['service_category'],
                        'description' => 'Development test provider account.',
                        'address' => $account['address'],
                        'approval_status' => 'pending',
                        'is_active' => true,
                        'is_demo' => false,
                    ]);
                }

                $this->command?->info("Created {$role} account (user ID {$user->id}).");
            }
        });
    }

    private function validateConfiguration(array $accounts): void
    {
        foreach (['admin', 'customer', 'provider'] as $role) {
            $account = $accounts[$role] ?? null;
            $required = ['name', 'email', 'phone', 'password'];

            if ($role === 'provider') {
                $required = array_merge($required, ['business_name', 'service_category', 'address']);
            }

            if (! is_array($account)) {
                throw new RuntimeException("Set all DRIVE_ASSIST_TEST_* environment values for the {$role} account.");
            }

            foreach ($required as $field) {
                if (! is_string($account[$field] ?? null) || trim($account[$field]) === '') {
                    throw new RuntimeException("Set the {$field} value for the {$role} account in the local environment.");
                }
            }

            if (! filter_var($account['email'], FILTER_VALIDATE_EMAIL) || strlen($account['password']) < 20) {
                throw new RuntimeException("The {$role} account requires a valid email and a password of at least 20 characters.");
            }
        }

        if (! in_array($accounts['provider']['service_category'], self::PROVIDER_CATEGORIES, true)) {
            throw new RuntimeException('The provider service category must be supported by the application.');
        }
    }

    private function assertExistingAccountIsUsable(User $user, string $role, string $password): void
    {
        if ($user->role !== $role || ! $user->is_active) {
            throw new RuntimeException("The configured {$role} test email already belongs to an incompatible or inactive user; no existing data was changed.");
        }

        if (! Hash::check($password, $user->password)) {
            throw new RuntimeException("The configured {$role} test email already exists with a different password; no existing data was changed.");
        }

        if ($role === User::ROLE_PROVIDER && ! $user->providerProfile()->exists()) {
            throw new RuntimeException('The configured provider test email has no provider profile; no existing data was changed.');
        }
    }
}
