<?php

namespace Database\Seeders;

use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\ServiceCategory;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ServiceCatalogSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'ev-charging' => 'EV Charging',
            'roadside-assistance' => 'Roadside Assistance',
            'tyres-wheels' => 'Tyres & Wheels',
            'inspection-diagnostics' => 'Inspection & Diagnostics',
            'cleaning-detailing' => 'Cleaning & Detailing',
            'repair-maintenance' => 'Repair & Maintenance',
            'battery-electrical' => 'Battery & Electrical',
        ];

        foreach ($categories as $id => $name) {
            ServiceCategory::query()->updateOrCreate(
                ['id' => $id],
                ['name' => $name, 'is_active' => true, 'is_demo' => true],
            );
        }

        $services = [
            [
                'id' => 'ev-charging',
                'name' => 'EV Charging',
                'category_id' => 'ev-charging',
                'description' => 'Convenient electric vehicle charging support for home, work, and everyday travel.',
                'image_url' => $this->image('photo-1593941707882-a5bba14938c7'),
                'base_price' => 1800,
                'duration_minutes' => 60,
                'duration_label' => '45-90 minutes',
                'features' => ['Charger and cable inspection', 'Basic charging guidance', 'Home visit options'],
                'sort_order' => 4,
            ],
            [
                'id' => 'towing',
                'name' => 'Towing',
                'category_id' => 'roadside-assistance',
                'description' => 'Local recovery support for breakdowns and short-distance vehicle transport.',
                'image_url' => $this->image('photo-1519245659620-e859806a8d3b'),
                'base_price' => 3500,
                'duration_minutes' => 60,
                'duration_label' => '30-90 minutes',
                'features' => ['Local vehicle recovery', 'Light-duty towing', 'Roadside coordination'],
                'sort_order' => 6,
            ],
            [
                'id' => 'tyre-repair',
                'name' => 'Tyre Repair',
                'category_id' => 'tyres-wheels',
                'description' => 'Inspection and repair options for common punctures and tyre pressure concerns.',
                'image_url' => $this->image('photo-1486262715619-67b85e0b08d3'),
                'base_price' => 1200,
                'duration_minutes' => 45,
                'duration_label' => '30-60 minutes',
                'features' => ['Puncture inspection', 'Pressure check', 'Wheel safety check'],
                'sort_order' => 12,
            ],
            [
                'id' => 'car-inspection',
                'name' => 'Car Inspection',
                'category_id' => 'inspection-diagnostics',
                'description' => 'A practical vehicle check covering key mechanical and safety points.',
                'image_url' => $this->image('photo-1487754180451-c456f719a1fc'),
                'base_price' => 4500,
                'duration_minutes' => 75,
                'duration_label' => '60-90 minutes',
                'features' => ['Visual safety check', 'Fluid and tyre inspection', 'Digital summary'],
                'sort_order' => 5,
            ],
            [
                'id' => 'car-detailing',
                'name' => 'Car Detailing',
                'category_id' => 'cleaning-detailing',
                'description' => 'Interior and exterior detailing options to refresh your car from top to bottom.',
                'image_url' => $this->image('photo-1607860108855-64acf2078ed9'),
                'base_price' => 6500,
                'duration_minutes' => 180,
                'duration_label' => '2-4 hours',
                'features' => ['Interior vacuum and wipe-down', 'Exterior wash and finish', 'Add-on options'],
                'sort_order' => 18,
            ],
            [
                'id' => 'car-cleaning',
                'name' => 'Car Cleaning',
                'category_id' => 'cleaning-detailing',
                'description' => 'A convenient wash and interior clean for a fresh, comfortable drive.',
                'image_url' => $this->image('photo-1607860108855-64acf2078ed9'),
                'base_price' => 2200,
                'duration_minutes' => 60,
                'duration_label' => '45-75 minutes',
                'features' => ['Exterior hand wash', 'Interior tidy and vacuum', 'Optional wax upgrade'],
                'sort_order' => 22,
            ],
            [
                'id' => 'mechanical-repair',
                'name' => 'Mechanical Repair',
                'category_id' => 'repair-maintenance',
                'description' => 'General mechanical troubleshooting and maintenance from a local workshop.',
                'image_url' => $this->image('photo-1487754180451-c456f719a1fc'),
                'base_price' => 3000,
                'duration_minutes' => 120,
                'duration_label' => '1-3 hours',
                'features' => ['Initial diagnostic check', 'Routine repair options', 'Estimate before work'],
                'sort_order' => 15,
            ],
            [
                'id' => 'battery-services',
                'name' => 'Battery Services',
                'category_id' => 'battery-electrical',
                'description' => 'Battery health checks and replacement guidance for everyday starting problems.',
                'image_url' => $this->image('photo-1619642751034-765dfdf7c58e'),
                'base_price' => 1500,
                'duration_minutes' => 45,
                'duration_label' => '30-60 minutes',
                'features' => ['Battery health check', 'Charging system check', 'Replacement options'],
                'sort_order' => 11,
            ],
        ];

        foreach ($services as $attributes) {
            $serviceAttributes = $attributes;
            unset($serviceAttributes['category_id']);
            $serviceAttributes['service_category_id'] = $attributes['category_id'];
            $serviceAttributes['is_active'] = true;
            $serviceAttributes['is_demo'] = true;

            Service::query()->updateOrCreate(
                ['id' => $attributes['id']],
                $serviceAttributes,
            );
        }

        $providers = [
            [
                'id' => 'voltway-charge',
                'name' => 'VoltWay Charge Co.',
                'service_category' => 'ev-charging',
                'city' => 'Lahore',
                'address' => 'Sample service area, Lahore',
                'description' => 'A fictional EV support team offering charger checks and at-home charging guidance.',
                'image_url' => $this->providerImage('photo-1560250097-0b93528c311a'),
                'email' => 'voltway-charge@demo.driveassist.test',
                'phone' => '+92 300 555 0141',
                'status' => 'approved',
                'active' => true,
                'services' => ['ev-charging'],
                'days' => [1, 2, 3, 4, 5, 6],
                'times' => ['09:00', '11:00', '14:00', '16:00'],
            ],
            [
                'id' => 'battery-bridge',
                'name' => 'Battery Bridge Mobile',
                'service_category' => 'ev-charging',
                'city' => 'Islamabad',
                'address' => 'Sample service area, Islamabad',
                'description' => 'A fictional mobile electrical team for sample battery and EV charging checks.',
                'image_url' => $this->providerImage('photo-1500648767791-00dcc994a43e'),
                'email' => 'battery-bridge@demo.driveassist.test',
                'phone' => '+92 300 555 0142',
                'status' => 'pending',
                'active' => true,
                'services' => ['battery-services', 'ev-charging'],
                'days' => [1, 2, 3, 4, 5, 6],
                'times' => ['08:30', '10:30', '13:30', '15:30'],
            ],
            [
                'id' => 'rapidroad-recovery',
                'name' => 'RapidRoad Recovery',
                'service_category' => 'towing',
                'city' => 'Rawalpindi',
                'address' => 'Sample service area, Rawalpindi',
                'description' => 'A fictional local towing and recovery team with light-duty transport options.',
                'image_url' => $this->providerImage('photo-1519085360753-af0119f7cbe7'),
                'email' => 'rapidroad-recovery@demo.driveassist.test',
                'phone' => '+92 300 555 0143',
                'status' => 'rejected',
                'active' => true,
                'services' => ['towing'],
                'days' => [1, 2, 3, 4, 5, 6, 7],
                'times' => ['08:00', '10:00', '12:00', '15:00'],
            ],
            [
                'id' => 'gripline-tyres',
                'name' => 'GripLine Tyre Workshop',
                'service_category' => 'tyres',
                'city' => 'Karachi',
                'address' => 'Sample service area, Karachi',
                'description' => 'A fictional neighbourhood tyre workshop for inspections, puncture repairs, and pressure checks.',
                'image_url' => $this->providerImage('photo-1560250097-0b93528c311a'),
                'email' => 'gripline-tyres@demo.driveassist.test',
                'phone' => '+92 300 555 0144',
                'status' => 'approved',
                'active' => true,
                'services' => ['tyre-repair'],
                'days' => [1, 2, 3, 4, 5, 6],
                'times' => ['09:00', '10:30', '13:00', '15:00'],
            ],
            [
                'id' => 'clearview-auto-care',
                'name' => 'ClearView Auto Care',
                'service_category' => 'inspection',
                'city' => 'Lahore',
                'address' => 'Sample service area, Lahore',
                'description' => 'A fictional inspection team offering sample pre-trip and general vehicle checks.',
                'image_url' => $this->providerImage('photo-1506794778202-cad84cf45f1d'),
                'email' => 'clearview-auto-care@demo.driveassist.test',
                'phone' => '+92 300 555 0145',
                'status' => 'pending',
                'active' => true,
                'services' => ['car-inspection'],
                'days' => [1, 2, 3, 4, 5, 6],
                'times' => ['09:00', '11:30', '14:00', '16:00'],
            ],
            [
                'id' => 'polish-and-pour',
                'name' => 'Polish & Pour Studio',
                'service_category' => 'detailing',
                'city' => 'Karachi',
                'address' => 'Sample service area, Karachi',
                'description' => 'A fictional car-care studio with sample interior cleaning and detailing packages.',
                'image_url' => $this->providerImage('photo-1507003211169-0a1dd7228f2d'),
                'email' => 'polish-and-pour@demo.driveassist.test',
                'phone' => '+92 300 555 0146',
                'status' => 'approved',
                'active' => true,
                'services' => ['car-detailing', 'car-cleaning'],
                'days' => [1, 2, 3, 4, 5],
                'times' => ['10:00', '12:30', '15:00'],
            ],
            [
                'id' => 'urban-wrench',
                'name' => 'Urban Wrench Garage',
                'service_category' => 'repair',
                'city' => 'Faisalabad',
                'address' => 'Sample service area, Faisalabad',
                'description' => 'A fictional independent garage for sample diagnostic and scheduled maintenance bookings.',
                'image_url' => $this->providerImage('photo-1534528741775-53994a69daeb'),
                'email' => 'urban-wrench@demo.driveassist.test',
                'phone' => '+92 300 555 0147',
                'status' => 'suspended',
                'active' => false,
                'services' => ['mechanical-repair', 'battery-services'],
                'days' => [1, 2, 3, 4, 5, 6],
                'times' => ['08:30', '10:30', '13:00', '15:30'],
            ],
            [
                'id' => 'demo-roadside-support',
                'name' => 'Demo Roadside Support',
                'service_category' => 'towing',
                'city' => 'Multan',
                'address' => 'Demo service area, Multan',
                'description' => 'Sample provider profile for testing towing, puncture support, and basic roadside battery assistance. This is not a real business.',
                'image_url' => null,
                'email' => 'demo-roadside-support@demo.driveassist.test',
                'phone' => '+92 300 555 0181',
                'status' => 'approved',
                'active' => true,
                'services' => ['towing', 'tyre-repair', 'battery-services'],
                'days' => [1, 2, 3, 4, 5, 6, 7],
                'times' => ['08:00', '10:00', '13:00', '16:00'],
            ],
            [
                'id' => 'demo-inspection-centre',
                'name' => 'Demo Inspection Centre',
                'service_category' => 'inspection',
                'city' => 'Peshawar',
                'address' => 'Demo service area, Peshawar',
                'description' => 'Sample provider profile for testing pre-trip and general vehicle inspection bookings. This is not a real business.',
                'image_url' => null,
                'email' => 'demo-inspection-centre@demo.driveassist.test',
                'phone' => '+92 300 555 0182',
                'status' => 'approved',
                'active' => true,
                'services' => ['car-inspection'],
                'days' => [1, 2, 3, 4, 5, 6],
                'times' => ['09:00', '11:00', '14:00', '16:00'],
            ],
            [
                'id' => 'demo-mechanic-point',
                'name' => 'Demo Mechanic Point',
                'service_category' => 'repair',
                'city' => 'Islamabad',
                'address' => 'Demo service area, Islamabad',
                'description' => 'Sample provider profile for testing mechanical repair and routine maintenance bookings. This is not a real business.',
                'image_url' => null,
                'email' => 'demo-mechanic-point@demo.driveassist.test',
                'phone' => '+92 300 555 0183',
                'status' => 'approved',
                'active' => true,
                'services' => ['mechanical-repair', 'battery-services'],
                'days' => [1, 2, 3, 4, 5, 6],
                'times' => ['08:30', '10:30', '13:00', '15:30'],
            ],
            [
                'id' => 'demo-battery-assist',
                'name' => 'Demo Battery Assist',
                'service_category' => 'battery-electrical',
                'city' => 'Lahore',
                'address' => 'Demo service area, Lahore',
                'description' => 'Sample provider profile for testing battery health checks and electrical service bookings. This is not a real business.',
                'image_url' => null,
                'email' => 'demo-battery-assist@demo.driveassist.test',
                'phone' => '+92 300 555 0184',
                'status' => 'approved',
                'active' => true,
                'services' => ['battery-services'],
                'days' => [1, 2, 3, 4, 5, 6],
                'times' => ['09:00', '11:00', '14:00', '16:00'],
            ],
        ];

        $serviceDurations = collect($services)->keyBy('id');

        foreach ($providers as $providerData) {
            $user = User::query()->firstOrCreate(
                ['email' => $providerData['email']],
                [
                    'name' => $providerData['name'],
                    'phone' => $providerData['phone'],
                    'role' => User::ROLE_PROVIDER,
                    'password' => Hash::make(Str::random(64)),
                ],
            );

            $profile = ProviderProfile::query()->firstOrCreate(
                ['user_id' => $user->id],
                [
                    'slug' => $providerData['id'],
                    'business_name' => $providerData['name'],
                    'service_category' => $providerData['service_category'],
                    'description' => $providerData['description'],
                    'address' => $providerData['address'],
                    'city' => $providerData['city'],
                    'image_url' => $providerData['image_url'],
                    'approval_status' => $providerData['status'],
                    'is_active' => $providerData['active'],
                    'is_demo' => true,
                ],
            );

            foreach ($providerData['services'] as $serviceId) {
                $serviceData = $serviceDurations[$serviceId];
                $profile->services()->syncWithoutDetaching([
                    $serviceId => [
                        'price' => $serviceData['base_price'],
                        'duration_minutes' => $serviceData['duration_minutes'],
                        'is_active' => true,
                    ],
                ]);
            }

            foreach ($providerData['days'] as $weekday) {
                foreach ($providerData['times'] as $time) {
                    $profile->availabilitySlots()->updateOrCreate(
                        ['weekday' => $weekday, 'start_time' => $time],
                        ['is_active' => true],
                    );
                }
            }
        }
    }

    private function image(string $photoId): string
    {
        return "https://images.unsplash.com/{$photoId}?auto=format&fit=crop&w=960&q=85";
    }

    private function providerImage(string $photoId): string
    {
        return "https://images.unsplash.com/{$photoId}?auto=format&fit=crop&w=640&q=80";
    }
}
