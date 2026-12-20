<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Services\ProviderAvailabilityQueryRequest;
use App\Http\Requests\Services\ProviderDirectoryRequest;
use App\Http\Requests\Services\ServiceDirectoryRequest;
use App\Http\Resources\ProviderResource;
use App\Http\Resources\ProviderServiceResource;
use App\Http\Resources\ServiceCategoryResource;
use App\Http\Resources\ServiceResource;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\ServiceCategory;
use App\Services\ProviderAvailabilityService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ServiceDirectoryController extends Controller
{
    public function __construct(private readonly ProviderAvailabilityService $availability) {}

    public function categories(): AnonymousResourceCollection
    {
        return ServiceCategoryResource::collection(
            ServiceCategory::query()->where('is_active', true)->orderBy('name')->get()
        );
    }

    public function services(ServiceDirectoryRequest $request): AnonymousResourceCollection
    {
        $filters = $request->validated();
        $query = Service::query()
            ->active()
            ->withAvg(['reviews as approved_reviews_avg_rating' => fn (Builder $reviews) => $reviews->where('status', 'approved')], 'rating')
            ->withCount(['reviews as approved_reviews_count' => fn (Builder $reviews) => $reviews->where('status', 'approved')])
            ->with([
                'category',
                'providers' => fn (BelongsToMany $providers) => $this->approvedProviders($providers),
            ]);

        if (! empty($filters['search'])) {
            $search = trim($filters['search']);
            $query->where(function (Builder $builder) use ($search): void {
                $builder->where('name', 'like', '%'.$search.'%')
                    ->orWhere('description', 'like', '%'.$search.'%')
                    ->orWhereHas('category', fn (Builder $category) => $category->where('name', 'like', '%'.$search.'%'));
            });
        }

        if (! empty($filters['category'])) {
            $query->where('service_category_id', $filters['category']);
        }

        if (! empty($filters['location'])) {
            $location = trim($filters['location']);
            $query->whereHas('providers', function (Builder $providers) use ($location): void {
                $this->approvedProviders($providers);
                $providers->where('provider_profiles.city', 'like', '%'.$location.'%');
            });
        }

        $query->orderBy(
            ($filters['sort'] ?? 'popular') === 'price' ? 'base_price' : 'sort_order'
        )->orderBy('name');

        return ServiceResource::collection($query->paginate($filters['per_page'] ?? 12));
    }

    public function showService(string $service): ServiceResource
    {
        $record = Service::query()
            ->active()
            ->withAvg(['reviews as approved_reviews_avg_rating' => fn (Builder $reviews) => $reviews->where('status', 'approved')], 'rating')
            ->withCount(['reviews as approved_reviews_count' => fn (Builder $reviews) => $reviews->where('status', 'approved')])
            ->with([
                'category',
                'providers' => fn (BelongsToMany $providers) => $this->approvedProviders($providers),
            ])
            ->whereKey($service)
            ->firstOrFail();

        return new ServiceResource($record);
    }

    public function providers(ProviderDirectoryRequest $request): AnonymousResourceCollection
    {
        $filters = $request->validated();
        $query = ProviderProfile::query()
            ->where('approval_status', 'approved')
            ->where('is_active', true)
            ->withAvg(['reviews as approved_reviews_avg_rating' => fn (Builder $reviews) => $reviews->where('status', 'approved')], 'rating')
            ->withCount(['reviews as approved_reviews_count' => fn (Builder $reviews) => $reviews->where('status', 'approved')])
            ->with([
                'user',
                'services' => fn (BelongsToMany $services) => $services->where('services.is_active', true)
                    ->wherePivot('is_active', true)
                    ->with('category'),
            ]);

        if (! empty($filters['search'])) {
            $search = trim($filters['search']);
            $query->where(function (Builder $builder) use ($search): void {
                $builder->where('business_name', 'like', '%'.$search.'%')
                    ->orWhere('description', 'like', '%'.$search.'%')
                    ->orWhere('city', 'like', '%'.$search.'%')
                    ->orWhereHas('services', fn (Builder $services) => $services
                        ->where('services.name', 'like', '%'.$search.'%')
                        ->where('services.is_active', true)
                        ->where('provider_services.is_active', true));
            });
        }

        if (! empty($filters['service_id'])) {
            $query->whereHas('services', fn (Builder $services) => $services
                ->where('services.id', $filters['service_id'])
                ->where('services.is_active', true)
                ->where('provider_services.is_active', true));
        }

        if (! empty($filters['category'])) {
            $query->whereHas('services', fn (Builder $services) => $services
                ->where('services.service_category_id', $filters['category'])
                ->where('services.is_active', true)
                ->where('provider_services.is_active', true));
        }

        if (! empty($filters['location'])) {
            $query->where('city', 'like', '%'.trim($filters['location']).'%');
        }

        return ProviderResource::collection(
            $query->orderBy('business_name')->paginate($filters['per_page'] ?? 12)
        );
    }

    public function showProvider(string $provider): ProviderResource
    {
        $record = $this->publicProvider($provider);

        return new ProviderResource($record);
    }

    public function providerServices(string $provider): AnonymousResourceCollection
    {
        $record = $this->publicProvider($provider);

        return ProviderServiceResource::collection(
            $record->services()
                ->where('services.is_active', true)
                ->where('provider_services.is_active', true)
                ->with('category')
                ->orderBy('services.name')
                ->get()
        );
    }

    public function providerAvailability(
        ProviderAvailabilityQueryRequest $request,
        string $provider,
    ): \Illuminate\Http\JsonResponse {
        $profile = $this->publicProvider($provider);
        $service = Service::query()->active()->whereKey($request->validated('service_id'))->firstOrFail();
        $slots = $this->availability->availableSlots($profile, $service, $request->validated('date'));

        return response()->json([
            'data' => $slots,
            'meta' => [
                'date' => $request->validated('date'),
                'timezone' => $this->availability->timezone(),
            ],
        ]);
    }

    private function publicProvider(string $slug): ProviderProfile
    {
        return ProviderProfile::query()
            ->where('slug', $slug)
            ->where('approval_status', 'approved')
            ->where('is_active', true)
            ->withAvg(['reviews as approved_reviews_avg_rating' => fn (Builder $reviews) => $reviews->where('status', 'approved')], 'rating')
            ->withCount(['reviews as approved_reviews_count' => fn (Builder $reviews) => $reviews->where('status', 'approved')])
            ->with([
                'user',
                'services' => fn (BelongsToMany $services) => $services->where('services.is_active', true)
                    ->wherePivot('is_active', true)
                    ->with('category'),
            ])
            ->firstOrFail();
    }

    private function approvedProviders(Builder|BelongsToMany $providers): void
    {
        $providers->where('provider_profiles.approval_status', 'approved')
            ->where('provider_profiles.is_active', true)
            ->where('provider_services.is_active', true);
    }
}
