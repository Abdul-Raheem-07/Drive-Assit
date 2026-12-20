<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductCatalogSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'engine-parts' => 'Engine Parts',
            'brake-system' => 'Brake System',
            'electrical' => 'Electrical',
            'tyres-wheels' => 'Tyres & Wheels',
            'accessories' => 'Accessories',
            'filters-fluids' => 'Filters & Fluids',
        ];

        foreach ($categories as $id => $name) {
            ProductCategory::query()->updateOrCreate(
                ['id' => $id],
                ['slug' => $id, 'name' => $name, 'description' => 'Clearly labelled demonstration category.', 'is_active' => true, 'is_demo' => true],
            );
        }

        $products = [
            ['brake-pad-set', 'Ceramic Brake Pad Set', 'RoadSure', 'brake-system', 8490, 12, 'A sample low-dust ceramic brake pad set.', 'photo-1486262715619-67b85e0b08d3', ['Material' => 'Ceramic composite', 'Fitment' => 'Front axle']],
            ['engine-air-filter', 'Engine Air Filter', 'Autoflow', 'filters-fluids', 2450, 23, 'A sample pleated replacement air filter.', 'photo-1558618666-fcd25c85cd64', ['Filter type' => 'Pleated panel', 'Fitment' => 'Vehicle-specific']],
            ['led-headlight-kit', 'LED Headlight Upgrade Kit', 'BrightDrive', 'electrical', 12750, 8, 'A sample LED headlight kit. Confirm compatibility before purchase.', 'photo-1511919884226-fd3cad34687c', ['Bulb type' => 'LED', 'Pack' => 'Pair']],
            ['all-season-tyre', 'All-Season Touring Tyre', 'GripWay', 'tyres-wheels', 18900, 16, 'A sample all-season touring tyre.', 'photo-1558618666-fcd25c85cd64', ['Size' => '205/55 R16 (sample)', 'Type' => 'All-season']],
            ['oil-filter', 'Spin-On Oil Filter', 'Autoflow', 'filters-fluids', 1690, 0, 'A sample spin-on oil filter.', 'photo-1558618666-fcd25c85cd64', ['Filter type' => 'Spin-on', 'Fitment' => 'Vehicle-specific']],
            ['spark-plug-set', 'Iridium Spark Plug Set', 'SparkPro', 'engine-parts', 5790, 14, 'A sample set of iridium spark plugs.', 'photo-1486262715619-67b85e0b08d3', ['Electrode' => 'Iridium', 'Pack' => 'Set of 4 (sample)']],
            ['alternator-belt', 'Serpentine Drive Belt', 'RoadSure', 'engine-parts', 3950, 5, 'A sample multi-rib drive belt.', 'photo-1486262715619-67b85e0b08d3', ['Profile' => 'Multi-rib', 'Fitment' => 'Vehicle-specific']],
            ['front-brake-rotor', 'Vented Front Brake Rotor', 'StopLine', 'brake-system', 11200, 9, 'A sample vented rotor for brake maintenance.', 'photo-1486262715619-67b85e0b08d3', ['Design' => 'Vented', 'Position' => 'Front']],
            ['battery-60ah', 'Maintenance-Free Battery 60Ah', 'VoltEdge', 'electrical', 24800, 4, 'A sample maintenance-free automotive battery.', 'photo-1511919884226-fd3cad34687c', ['Capacity' => '60Ah (sample)', 'Voltage' => '12V']],
            ['wheel-cover-set', '16-inch Wheel Cover Set', 'GripWay', 'tyres-wheels', 6200, 7, 'A sample set of four snap-on wheel covers.', 'photo-1558618666-fcd25c85cd64', ['Diameter' => '16 inch', 'Pack' => 'Set of 4']],
            ['floor-mat-set', 'All-Weather Floor Mat Set', 'CabinCare', 'accessories', 7350, 18, 'A sample all-weather mat set.', 'photo-1511919884226-fd3cad34687c', ['Material' => 'Rubber blend (sample)', 'Pack' => 'Front and rear set']],
            ['coolant-1l', 'Ready-to-Use Coolant 1L', 'Autoflow', 'filters-fluids', 1850, 21, 'A sample ready-to-use coolant.', 'photo-1558618666-fcd25c85cd64', ['Volume' => '1 litre', 'Type' => 'Ready-to-use (sample)']],
        ];

        foreach ($products as [$id, $name, $brand, $categoryId, $price, $stock, $description, $photoId, $specifications]) {
            Product::query()->updateOrCreate(
                ['id' => $id],
                [
                    'slug' => Str::slug($id),
                    'category_id' => $categoryId,
                    'name' => $name,
                    'brand' => $brand,
                    'description' => $description.' Demo catalogue record only.',
                    'price' => $price,
                    'stock' => $stock,
                    'image_url' => "https://images.unsplash.com/{$photoId}?auto=format&fit=crop&w=960&q=85",
                    'specifications' => $specifications,
                    'is_featured' => in_array($id, ['brake-pad-set', 'engine-air-filter', 'led-headlight-kit', 'spark-plug-set', 'battery-60ah'], true),
                    'is_active' => true,
                    'is_demo' => true,
                ],
            );
        }
    }
}
