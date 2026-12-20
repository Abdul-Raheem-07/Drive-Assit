<?php

namespace Tests\Feature;

use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_register_and_receives_a_token_without_sensitive_fields(): void
    {
        $response = $this->postJson('/api/register', $this->registrationData());

        $response->assertCreated()
            ->assertJsonPath('data.user.name', 'Jordan Lee')
            ->assertJsonPath('data.user.role', 'customer')
            ->assertJsonStructure(['data' => ['user' => ['id', 'name', 'email', 'phone', 'role'], 'token']])
            ->assertJsonMissingPath('data.user.password');

        $this->assertDatabaseHas('users', [
            'email' => 'jordan@example.test',
            'role' => 'customer',
        ]);
        $user = User::query()->where('email', 'jordan@example.test')->firstOrFail();
        $this->assertTrue(Hash::check('SecurePass123!', $user->password));
        $this->assertDatabaseMissing('provider_profiles', ['user_id' => $response->json('data.user.id')]);
        $this->assertDatabaseHas('personal_access_tokens', ['tokenable_id' => $response->json('data.user.id')]);
    }

    public function test_provider_registration_creates_a_pending_provider_profile(): void
    {
        $response = $this->postJson('/api/register', array_merge($this->registrationData(), [
            'role' => 'provider',
            'business_name' => 'Northside Auto Care',
            'service_category' => 'repair',
            'address' => '45 Example Road',
        ]));

        $response->assertCreated()
            ->assertJsonPath('data.user.role', 'provider')
            ->assertJsonPath('data.user.provider_profile.business_name', 'Northside Auto Care')
            ->assertJsonPath('data.user.provider_profile.approval_status', 'pending');

        $this->assertDatabaseHas('provider_profiles', [
            'user_id' => $response->json('data.user.id'),
            'approval_status' => 'pending',
        ]);
    }

    public function test_duplicate_email_registration_is_rejected_case_insensitively(): void
    {
        $this->postJson('/api/register', $this->registrationData())->assertCreated();

        $duplicate = array_merge($this->registrationData(), ['email' => 'JORDAN@example.test']);
        $this->postJson('/api/register', $duplicate)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_invalid_registration_data_and_admin_self_registration_are_rejected(): void
    {
        $this->postJson('/api/register', array_merge($this->registrationData(), [
            'phone' => 'not-a-phone',
            'password' => 'short',
            'password_confirmation' => 'different',
            'role' => 'admin',
        ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['phone', 'password', 'role']);

        $this->assertDatabaseCount('users', 0);
    }

    public function test_registered_customer_can_log_in(): void
    {
        $this->postJson('/api/register', $this->registrationData())->assertCreated();

        $this->postJson('/api/login', [
            'email' => 'JORDAN@example.test',
            'password' => 'SecurePass123!',
        ])
            ->assertOk()
            ->assertJsonPath('data.user.email', 'jordan@example.test')
            ->assertJsonStructure(['data' => ['user' => ['id', 'role'], 'token']]);
    }

    public function test_invalid_login_credentials_are_rejected(): void
    {
        User::factory()->create([
            'email' => 'jordan@example.test',
            'password' => 'SecurePass123!',
        ]);

        $this->postJson('/api/login', [
            'email' => 'jordan@example.test',
            'password' => 'incorrect',
        ])->assertUnauthorized()
            ->assertJsonPath('message', 'Invalid email or password.');
    }

    public function test_authenticated_user_endpoint_returns_the_current_user(): void
    {
        $user = User::factory()->create();

        $this->getJson('/api/user')
            ->assertUnauthorized()
            ->assertJsonStructure(['message', 'errors']);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.role', 'customer')
            ->assertJsonMissingPath('data.password');
    }

    public function test_logout_revokes_the_current_bearer_token(): void
    {
        $registered = $this->postJson('/api/register', $this->registrationData())->assertCreated();
        $token = $registered->json('data.token');

        $this->withToken($token)->postJson('/api/logout')
            ->assertOk()
            ->assertJsonPath('message', 'Signed out successfully.');

        $this->assertDatabaseCount('personal_access_tokens', 0);
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/user')->assertUnauthorized();
    }

    public function test_authenticated_user_can_update_profile_without_changing_role(): void
    {
        $user = User::factory()->create(['name' => 'Jordan Lee']);

        $this->actingAs($user, 'sanctum')
            ->patchJson('/api/user/profile', [
                'name' => 'Jordan Updated',
                'phone' => '+92 300 7654321',
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Jordan Updated')
            ->assertJsonPath('data.phone', '+92 300 7654321')
            ->assertJsonPath('data.role', 'customer');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Jordan Updated',
            'role' => 'customer',
        ]);
    }

    public function test_admin_only_route_rejects_customers_and_allows_admins(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($customer, 'sanctum')
            ->getJson('/api/admin/access-check')
            ->assertForbidden();

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/access-check')
            ->assertOk()
            ->assertJsonPath('data.role', 'admin');
    }

    public function test_role_escalation_is_rejected_during_profile_update(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);

        $this->actingAs($customer, 'sanctum')
            ->patchJson('/api/user/profile', ['role' => 'admin'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('role');

        $this->assertSame('customer', $customer->fresh()->role);
    }

    public function test_customers_cannot_submit_provider_profile_fields(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);

        $this->actingAs($customer, 'sanctum')
            ->patchJson('/api/user/profile', [
                'provider_profile' => ['business_name' => 'Not allowed'],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('provider_profile');

        $this->assertSame(0, ProviderProfile::query()->count());
    }

    public function test_provider_can_update_its_provider_profile(): void
    {
        $provider = User::factory()->create(['role' => 'provider']);
        $provider->providerProfile()->create([
            'business_name' => 'Northside Auto Care',
            'service_category' => 'repair',
            'address' => '45 Example Road',
            'approval_status' => 'pending',
        ]);

        $this->actingAs($provider, 'sanctum')
            ->patchJson('/api/user/profile', [
                'provider_profile' => [
                    'business_name' => 'Northside Auto Centre',
                    'address' => '46 Example Road',
                ],
            ])
            ->assertOk()
            ->assertJsonPath('data.provider_profile.business_name', 'Northside Auto Centre')
            ->assertJsonPath('data.provider_profile.address', '46 Example Road');

        $this->assertDatabaseHas('provider_profiles', [
            'user_id' => $provider->id,
            'business_name' => 'Northside Auto Centre',
        ]);
    }

    private function registrationData(): array
    {
        return [
            'name' => 'Jordan Lee',
            'email' => 'jordan@example.test',
            'phone' => '+92 300 1234567',
            'password' => 'SecurePass123!',
            'password_confirmation' => 'SecurePass123!',
        ];
    }
}
