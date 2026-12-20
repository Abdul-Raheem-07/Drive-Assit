<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Products\ProductDirectoryRequest;
use App\Http\Requests\Products\SaveProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(ProductDirectoryRequest $request): AnonymousResourceCollection
    {
        return ProductResource::collection(
            $this->filteredQuery($request->validated())->paginate($request->validated('per_page', 12)),
        );
    }

    public function show(string $product): ProductResource
    {
        return new ProductResource($this->baseQuery()->where('id', $product)->where('is_active', true)->firstOrFail());
    }

    public function adminIndex(ProductDirectoryRequest $request): AnonymousResourceCollection
    {
        return ProductResource::collection(
            $this->filteredQuery($request->validated(), true)->paginate($request->validated('per_page', 12)),
        );
    }

    public function store(SaveProductRequest $request): JsonResponse
    {
        $attributes = $request->validated();
        $productId = $this->uniqueId($attributes['name']);
        $product = Product::query()->create(array_merge($attributes, [
            'id' => $productId,
            'slug' => $productId,
            'is_active' => $attributes['is_active'] ?? true,
        ]));

        return response()->json([
            'data' => new ProductResource($product->load('category')),
            'message' => 'Product created.',
        ], 201);
    }

    public function update(SaveProductRequest $request, string $product): ProductResource
    {
        $record = Product::query()->whereKey($product)->firstOrFail();
        $record->fill($request->validated())->save();

        return new ProductResource($record->load('category'));
    }

    public function deactivate(string $product): JsonResponse
    {
        $record = Product::query()->whereKey($product)->firstOrFail();
        $record->update(['is_active' => false]);

        return response()->json(['data' => null, 'message' => 'Product deactivated; order history is preserved.']);
    }

    private function filteredQuery(array $filters, bool $includeInactive = false)
    {
        $query = $this->baseQuery();
        if (! $includeInactive) {
            $query->where('is_active', true)->whereHas('category', fn ($category) => $category->where('is_active', true));
        }
        if (isset($filters['search'])) {
            $search = $filters['search'];
            $query->where(fn ($builder) => $builder
                ->where('name', 'like', "%{$search}%")
                ->orWhere('brand', 'like', "%{$search}%")
                ->orWhere('sku', 'like', "%{$search}%"));
        }
        if (isset($filters['category'])) {
            $query->where('category_id', $filters['category']);
        }
        if (isset($filters['brand'])) {
            $query->where('brand', $filters['brand']);
        }
        if (isset($filters['min_price'])) {
            $query->where('price', '>=', $filters['min_price']);
        }
        if (isset($filters['max_price'])) {
            $query->where('price', '<=', $filters['max_price']);
        }
        if (filter_var($filters['in_stock'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
            $query->where('stock', '>', 0);
        }

        return match ($filters['sort'] ?? 'featured') {
            'price_asc' => $query->orderBy('price')->orderBy('name'),
            'price_desc' => $query->orderByDesc('price')->orderBy('name'),
            'newest' => $query->latest(),
            'name' => $query->orderBy('name'),
            default => $query->orderByDesc('is_featured')->orderBy('name'),
        };
    }

    private function baseQuery()
    {
        return Product::query()
            ->with('category')
            ->withAvg(['reviews as approved_reviews_avg_rating' => fn ($query) => $query->where('status', 'approved')], 'rating')
            ->withCount(['reviews as approved_reviews_count' => fn ($query) => $query->where('status', 'approved')]);
    }

    private function uniqueId(string $name): string
    {
        $base = Str::slug($name);
        $id = $base;
        $suffix = 2;
        while (Product::query()->whereKey($id)->exists()) {
            $id = $base.'-'.$suffix++;
        }

        return $id;
    }
}
