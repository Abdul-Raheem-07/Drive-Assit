<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DevelopmentTestAccountsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DevelopmentTestAccountsSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_creates_active_test_accounts_with_a_pending_provider_profile(): void
    {
        $this->configureTestAccounts();
        $this->seed(DevelopmentTestAccountsSeeder::class);

        $admin = User::query()->where('email', 'test-admin@example.test')->firstOrFail();
        $customer = User::query()->where('email', 'test-customer@example.test')->firstOrFail();
        $provider = User::query()->where('email', 'test-provider@example.test')->firstOrFail();

        $this->assertSame(User::ROLE_ADMIN, $admin->role);
        $this->assertSame(User::ROLE_CUSTOMER, $customer->role);
        $this->assertSame(User::ROLE_PROVIDER, $provider->role);
        $this->assertTrue($admin->is_active);
        $this->assertTrue($customer->is_active);
        $this->assertTrue($provider->is_active);
        $this->assertTrue(Hash::check('test-admin-password-that-is-long-enough', $admin->password));
        $this->assertDatabaseHas('provider_profiles', [
            'user_id' => $provider->id,
            'business_name' => 'Test Garage',
            'approval_status' => 'pending',
        ]);
    }

    public function test_reseeding_does_not_overwrite_existing_accounts_or_provider_approval(): void
    {
        $this->configureTestAccounts();
        $this->seed(DevelopmentTestAccountsSeeder::class);

        $admin = User::query()->where('email', 'test-admin@example.test')->firstOrFail();
        $provider = User::query()->where('email', 'test-provider@example.test')->firstOrFail();
        $admin->update(['name' => 'Manually Maintained Admin']);
        $provider->providerProfile()->update(['approval_status' => 'approved']);

        $this->seed(DevelopmentTestAccountsSeeder::class);

        $this->assertSame('Manually Maintained Admin', $admin->fresh()->name);
        $this->assertSame('approved', $provider->providerProfile()->firstOrFail()->approval_status);
        $this->assertDatabaseCount('users', 3);
    }

    private function configureTestAccounts(): void
    {
        config([
            'admin.test_accounts' => [
                'admin' => [
                    'name' => 'Test Admin',
                    'email' => 'test-admin@example.test',
                    'phone' => '+92 300 1110001',
                    'password' => 'test-admin-password-that-is-long-enough',
                ],
                'customer' => [
                    'name' => 'Test Customer',
                    'email' => 'test-customer@example.test',
                    'phone' => '+92 300 1110002',
                    'password' => 'test-customer-password-that-is-long-enough',
                ],
                'provider' => [
                    'name' => 'Test Provider',
                    'email' => 'test-provider@example.test',
                    'phone' => '+92 300 1110003',
                    'password' => 'test-provider-password-that-is-long-enough',
                    'business_name' => 'Test Garage',
                    'service_category' => 'repair',
                    'address' => '1 Test Street, Lahore',
                ],
            ],
        ]);
    }
}
