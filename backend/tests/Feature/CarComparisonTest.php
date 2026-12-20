<?php

namespace Tests\Feature;

use App\Models\Car;
use App\Models\User;
use Database\Seeders\CarComparisonSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CarComparisonTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_car_search_and_comparison_return_database_specifications(): void
    {
        $comet = $this->makeCar(['brand' => 'Example Motors', 'model' => 'Comet']);
        $terra = $this->makeCar(['brand' => 'Example Motors', 'model' => 'Terra', 'fuel_type' => 'Hybrid']);
        $inactive = $this->makeCar(['is_active' => false, 'model' => 'Hidden']);

        $this->getJson('/api/cars?search=Comet')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $comet->id);

        $this->getJson('/api/cars/'.$comet->id)
            ->assertOk()
            ->assertJsonPath('data.engine_capacity_cc', 1498)
            ->assertJsonPath('data.fuel_efficiency_unit', 'km/l')
            ->assertJsonPath('data.additional_specifications.Drivetrain', 'Front-wheel drive');

        $this->getJson('/api/cars/compare?ids[]='.$comet->id.'&ids[]='.$terra->id)
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $comet->id)
            ->assertJsonPath('data.1.id', $terra->id);

        $this->getJson('/api/cars/'.$inactive->id)->assertNotFound();
        $this->getJson('/api/cars/compare?ids[]='.$comet->id.'&ids[]='.$inactive->id)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('ids.1');
    }

    public function test_compare_validates_selection_count_duplicates_and_unknown_ids(): void
    {
        $car = $this->makeCar();
        $second = $this->makeCar(['model' => 'Second']);

        $this->getJson('/api/cars/compare?ids[]='.$car->id)->assertUnprocessable();
        $this->getJson('/api/cars/compare?ids[]='.$car->id.'&ids[]='.$car->id)->assertUnprocessable();
        $this->getJson('/api/cars/compare?ids[]='.$car->id.'&ids[]=999999')->assertUnprocessable();
        $this->getJson('/api/cars/compare?ids[]='.$car->id.'&ids[]='.$second->id.'&ids[]=3&ids[]=4&ids[]=5')
            ->assertUnprocessable();
    }

    public function test_catalog_filters_by_brand_model_fuel_and_overlapping_price_range_with_provenance(): void
    {
        $toyota = $this->makeCar([
            'brand' => 'Toyota',
            'model' => 'Prius',
            'variant' => '1.8 U Hybrid',
            'fuel_type' => 'Hybrid',
            'price' => null,
            'price_min' => 10000000,
            'price_max' => 12000000,
            'price_basis' => 'used_market_asking',
            'price_source_name' => 'PakWheels',
            'price_source_url' => 'https://www.pakwheels.com/new-cars/toyota/prius/',
            'price_checked_at' => '2026-01-02',
        ]);
        $this->makeCar([
            'brand' => 'Suzuki',
            'model' => 'Alto',
            'fuel_type' => 'Petrol',
            'price_min' => 2994861,
            'price_max' => 2994861,
        ]);

        $this->getJson('/api/cars?brand=Toy&model=Prius&fuel_type=Hybrid&price_min=11000000&price_max=11500000')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $toyota->id)
            ->assertJsonPath('data.0.variant', '1.8 U Hybrid')
            ->assertJsonPath('data.0.price', null)
            ->assertJsonPath('data.0.price_min', 10000000)
            ->assertJsonPath('data.0.price_max', 12000000)
            ->assertJsonPath('data.0.price_basis', 'used_market_asking')
            ->assertJsonPath('data.0.price_source_name', 'PakWheels')
            ->assertJsonPath('data.0.price_checked_at', '2026-01-02');

        $this->getJson('/api/cars?brand=Suzuki&price_min=3000000')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->getJson('/api/cars?price_min=5000000&price_max=1000000')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['price_min', 'price_max']);
    }

    public function test_admin_manages_car_records_and_public_catalog_excludes_deactivated_cars(): void
    {
        $payload = [
            'brand' => 'Example Motors',
            'model' => 'Roadster',
            'manufacturing_year' => 2025,
            'variant' => 'Base',
            'price' => 3500000,
            'price_min' => 3500000,
            'price_max' => 3500000,
            'price_basis' => 'ex_factory',
            'price_source_name' => 'Test source',
            'price_source_url' => 'https://example.test/price',
            'price_checked_at' => '2026-01-02',
            'fuel_type' => 'Petrol',
            'engine_capacity_cc' => 1498,
            'transmission' => 'Automatic',
            'fuel_efficiency' => 15.2,
            'fuel_efficiency_unit' => 'km/l',
            'seating_capacity' => 5,
            'body_type' => 'Sedan',
            'additional_specifications' => ['Drivetrain' => 'Front-wheel drive'],
        ];

        $this->postJson('/api/admin/cars', $payload)->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_CUSTOMER]));
        $this->postJson('/api/admin/cars', $payload)->assertForbidden();

        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));
        $id = $this->postJson('/api/admin/cars', $payload)
            ->assertCreated()
            ->assertJsonPath('data.is_demo', false)
            ->json('data.id');

        $this->getJson('/api/admin/cars?search=Roadster')
            ->assertOk()
            ->assertJsonPath('data.0.id', $id);

        $this->patchJson('/api/admin/cars/'.$id, array_merge($payload, ['model' => 'Roadster S']))
            ->assertOk()
            ->assertJsonPath('data.model', 'Roadster S');

        $this->deleteJson('/api/admin/cars/'.$id)
            ->assertOk()
            ->assertJsonPath('data.is_active', false);
        $this->getJson('/api/cars?search=Roadster')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_admin_cannot_save_reversed_price_ranges_or_future_source_dates(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));
        $payload = [
            'brand' => 'Example Motors',
            'model' => 'Market car',
            'manufacturing_year' => 2025,
            'price_min' => 4000000,
            'price_max' => 3000000,
            'price_basis' => 'ex_factory',
            'price_source_name' => 'Test source',
            'price_source_url' => 'https://example.test/price',
            'price_checked_at' => now()->toDateString(),
            'price_source_updated_at' => now()->addDay()->toDateString(),
            'fuel_type' => 'Petrol',
        ];

        $this->postJson('/api/admin/cars', $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['price_min', 'price_max', 'price_source_updated_at']);
    }

    public function test_car_seed_is_source_attributed_and_safe_to_rerun(): void
    {
        $this->seed(CarComparisonSeeder::class);
        $this->seed(CarComparisonSeeder::class);

        $this->assertDatabaseCount('cars', 17);

        $city = Car::query()->where('slug', 'honda-city-1-2l-cvt-2026')->firstOrFail();
        $this->assertFalse($city->is_demo);
        $this->assertSame('local_assembly', $city->assembly_status);
        $this->assertNull($city->price_source_updated_at);
        $this->assertSame('2026-12-21', $city->price_checked_at->toDateString());

        $prius = Car::query()->where('slug', 'toyota-prius-1-8-u-hybrid')->firstOrFail();
        $this->assertFalse($prius->is_demo);
        $this->assertSame('used_market_asking', $prius->price_basis);
        $this->assertNull($prius->price_source_updated_at);

        $kia = Car::query()->where('slug', 'kia-sportage-l-1-6l-turbo-hybrid-fwd')->firstOrFail();
        $this->assertSame('Kia Lucky Motor Corporation', $kia->price_source_name);
        $this->assertNull($kia->engine_capacity_cc);
        $this->assertNull($kia->price_source_updated_at);

        $demoCar = Car::query()->where('slug', 'drive-assist-demo-comet-15')->firstOrFail();
        $this->assertTrue($demoCar->is_demo);
    }

    private function makeCar(array $overrides = []): Car
    {
        return Car::query()->create(array_merge([
            'slug' => 'sample-car-'.uniqid(),
            'brand' => 'Example Motors',
            'model' => 'Sample',
            'manufacturing_year' => 2024,
            'price' => 2500000,
            'currency' => 'PKR',
            'fuel_type' => 'Petrol',
            'engine_capacity_cc' => 1498,
            'transmission' => 'Manual',
            'fuel_efficiency' => 14.5,
            'fuel_efficiency_unit' => 'km/l',
            'seating_capacity' => 5,
            'body_type' => 'Sedan',
            'additional_specifications' => ['Drivetrain' => 'Front-wheel drive'],
            'is_active' => true,
            'is_demo' => false,
        ], $overrides));
    }
}
