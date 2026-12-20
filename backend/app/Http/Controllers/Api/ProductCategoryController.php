<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Products\SaveProductCategoryRequest;
use App\Http\Resources\ProductCategoryResource;
use App\Models\ProductCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class ProductCategoryController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return ProductCategoryResource::collection(
            ProductCategory::query()->where('is_active', true)->withCount([
                'products' => fn ($query) => $query->where('is_active', true),
            ])->orderBy('name')->get(),
        );
    }

    public function adminIndex(): AnonymousResourceCollection
    {
        return ProductCategoryResource::collection(
            ProductCategory::query()->withCount('products')->orderBy('name')->get(),
        );
    }

    public function store(SaveProductCategoryRequest $request): JsonResponse
    {
        $attributes = $request->validated();
        $slug = $this->uniqueSlug($attributes['name']);
        $category = ProductCategory::query()->create([
            'id' => $slug,
            'slug' => $slug,
            'name' => $attributes['name'],
            'description' => $attributes['description'] ?? null,
            'is_active' => $attributes['is_active'] ?? true,
        ]);

        return response()->json([
            'data' => new ProductCategoryResource($category),
            'message' => 'Category created.',
        ], 201);
    }

    public function update(SaveProductCategoryRequest $request, string $category): ProductCategoryResource
    {
        $record = ProductCategory::query()->whereKey($category)->firstOrFail();
        $record->fill($request->validated())->save();

        return new ProductCategoryResource($record->loadCount('products'));
    }

    public function destroy(string $category): JsonResponse
    {
        $record = ProductCategory::query()->whereKey($category)->firstOrFail();
        if ($record->products()->exists()) {
            $record->update(['is_active' => false]);

            return response()->json([
                'data' => new ProductCategoryResource($record->loadCount('products')),
                'message' => 'Category has products and was deactivated instead of deleted.',
            ]);
        }

        $record->delete();

        return response()->json(['data' => null, 'message' => 'Category deleted.']);
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name);
        $slug = $base;
        $suffix = 2;
        while (ProductCategory::query()->whereKey($slug)->orWhere('slug', $slug)->exists()) {
            $slug = $base.'-'.$suffix++;
        }

        return $slug;
    }
}
