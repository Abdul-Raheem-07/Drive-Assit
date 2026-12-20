<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cars\CarDirectoryRequest;
use App\Http\Requests\Cars\CompareCarsRequest;
use App\Http\Requests\Cars\SaveCarRequest;
use App\Http\Resources\CarResource;
use App\Models\Car;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class CarController extends Controller
{
    public function index(CarDirectoryRequest $request): AnonymousResourceCollection
    {
        return CarResource::collection(
            $this->filteredQuery($request->validated())
                ->paginate($request->validated('per_page', 12)),
        );
    }

    public function compare(CompareCarsRequest $request): AnonymousResourceCollection
    {
        $ids = array_map('intval', $request->validated('ids'));
        $cars = Car::query()->where('is_active', true)->whereIn('id', $ids)->get()->keyBy('id');

        return CarResource::collection(collect($ids)->map(fn (int $id) => $cars->get($id)));
    }

    public function show(Car $car): CarResource
    {
        abort_unless($car->is_active, 404);

        return new CarResource($car);
    }

    public function adminIndex(CarDirectoryRequest $request): AnonymousResourceCollection
    {
        return CarResource::collection(
            $this->filteredQuery($request->validated(), true)
                ->paginate($request->validated('per_page', 12)),
        );
    }

    public function store(SaveCarRequest $request): JsonResponse
    {
        $attributes = $request->validated();
        $attributes['slug'] = $this->uniqueSlug(implode('-', array_filter([
            $attributes['brand'],
            $attributes['model'],
            $attributes['variant'] ?? null,
            $attributes['manufacturing_year'] ?? null,
        ])));
        $attributes['is_active'] = $attributes['is_active'] ?? true;
        $attributes['is_demo'] = $attributes['is_demo'] ?? false;
        $car = Car::query()->create($attributes);

        return response()->json([
            'data' => new CarResource($car),
            'message' => 'Car comparison record created.',
        ], 201);
    }

    public function update(SaveCarRequest $request, Car $car): CarResource
    {
        $car->fill($request->validated())->save();

        return new CarResource($car->refresh());
    }

    public function deactivate(Car $car): JsonResponse
    {
        $car->update(['is_active' => false]);

        return response()->json([
            'data' => new CarResource($car->refresh()),
            'message' => 'Car comparison record deactivated.',
        ]);
    }

    private function filteredQuery(array $filters, bool $includeInactive = false): Builder
    {
        $query = Car::query();
        if (! $includeInactive) {
            $query->where('is_active', true);
        }
        if (isset($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $builder) use ($search): void {
                $builder->where('brand', 'like', "%{$search}%")
                    ->orWhere('model', 'like', "%{$search}%")
                    ->orWhere('variant', 'like', "%{$search}%")
                    ->orWhere('fuel_type', 'like', "%{$search}%")
                    ->orWhere('body_type', 'like', "%{$search}%");
                if (ctype_digit($search)) {
                    $builder->orWhere('manufacturing_year', (int) $search);
                }
            });
        }
        if (isset($filters['brand'])) {
            $query->where('brand', 'like', '%'.$filters['brand'].'%');
        }
        if (isset($filters['model'])) {
            $query->where(function (Builder $builder) use ($filters): void {
                $builder->where('model', 'like', '%'.$filters['model'].'%')
                    ->orWhere('variant', 'like', '%'.$filters['model'].'%');
            });
        }
        if (isset($filters['fuel_type'])) {
            $query->where('fuel_type', $filters['fuel_type']);
        }
        if (isset($filters['body_type'])) {
            $query->where('body_type', $filters['body_type']);
        }
        if (isset($filters['year'])) {
            $query->where('manufacturing_year', $filters['year']);
        }
        if (isset($filters['price_min'])) {
            $priceMin = $filters['price_min'];
            $query->where(function (Builder $builder) use ($priceMin): void {
                $builder->where('price_max', '>=', $priceMin)
                    ->orWhere(function (Builder $builder) use ($priceMin): void {
                        $builder->whereNull('price_max')->where('price', '>=', $priceMin);
                    })
                    ->orWhere(function (Builder $builder) use ($priceMin): void {
                        $builder->whereNull('price_max')
                            ->whereNull('price')
                            ->where('price_min', '>=', $priceMin);
                    });
            });
        }
        if (isset($filters['price_max'])) {
            $priceMax = $filters['price_max'];
            $query->where(function (Builder $builder) use ($priceMax): void {
                $builder->where('price_min', '<=', $priceMax)
                    ->orWhere(function (Builder $builder) use ($priceMax): void {
                        $builder->whereNull('price_min')->where('price', '<=', $priceMax);
                    })
                    ->orWhere(function (Builder $builder) use ($priceMax): void {
                        $builder->whereNull('price_min')
                            ->whereNull('price')
                            ->where('price_max', '<=', $priceMax);
                    });
            });
        }

        return $query->orderBy('brand')->orderBy('model')->orderByDesc('manufacturing_year');
    }

    private function uniqueSlug(string $value): string
    {
        $base = Str::slug($value);
        $slug = $base;
        $suffix = 2;
        while (Car::query()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$suffix++;
        }

        return $slug;
    }
}
