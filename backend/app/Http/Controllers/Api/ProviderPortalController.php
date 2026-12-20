<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Providers\ProviderBookingDecisionRequest;
use App\Http\Requests\Providers\UpdateProviderBookingStatusRequest;
use App\Http\Requests\Providers\UpdateProviderProfileRequest;
use App\Http\Requests\Providers\UpdateProviderServicesRequest;
use App\Http\Resources\BookingResource;
use App\Http\Resources\ProviderResource;
use App\Http\Resources\ProviderServiceResource;
use App\Http\Resources\ServiceResource;
use App\Models\Booking;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Services\BookingWorkflowService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ProviderPortalController extends Controller
{
    public function __construct(private readonly BookingWorkflowService $workflow) {}

    public function dashboard(Request $request): JsonResponse
    {
        $provider = $this->providerFor($request);

        return response()->json([
            'data' => [
                'provider' => new ProviderResource($provider),
                'booking_counts' => [
                    'pending' => $provider->bookings()->where('status', Booking::STATUS_PENDING)->count(),
                    'active' => $provider->bookings()->whereIn('status', [
                        Booking::STATUS_ACCEPTED,
                        Booking::STATUS_IN_PROGRESS,
                    ])->count(),
                    'completed' => $provider->bookings()->where('status', Booking::STATUS_COMPLETED)->count(),
                ],
            ],
        ]);
    }

    public function updateProfile(UpdateProviderProfileRequest $request): ProviderResource
    {
        $provider = $this->providerFor($request);
        $provider->fill($request->validated())->save();

        return new ProviderResource($provider->load(['user', 'services.category']));
    }

    public function services(Request $request): JsonResponse
    {
        $provider = $this->providerFor($request);
        $assigned = $provider->services()
            ->where('services.is_active', true)
            ->where('provider_services.is_active', true)
            ->with('category')
            ->orderBy('services.name')
            ->get();
        $catalog = Service::query()->active()->with('category')->orderBy('name')->get();

        return response()->json([
            'data' => [
                'assigned' => ProviderServiceResource::collection($assigned),
                'catalog' => ServiceResource::collection($catalog),
            ],
        ]);
    }

    public function updateServices(UpdateProviderServicesRequest $request): JsonResponse
    {
        $services = collect($request->validated('services'))->mapWithKeys(fn (array $service) => [
            $service['id'] => [
                'price' => $service['price'],
                'duration_minutes' => $service['duration_minutes'],
                'is_active' => true,
            ],
        ])->all();

        DB::transaction(function () use ($request, $services): void {
            $provider = $this->approvedProviderFor($request, true);
            $provider->services()->sync($services);
        });

        return $this->services($request);
    }

    public function bookings(Request $request): AnonymousResourceCollection
    {
        $provider = $this->approvedProviderFor($request);
        $filters = $request->validate([
            'status' => ['sometimes', 'string', Rule::in([
                Booking::STATUS_PENDING,
                Booking::STATUS_ACCEPTED,
                Booking::STATUS_REJECTED,
                Booking::STATUS_IN_PROGRESS,
                Booking::STATUS_COMPLETED,
                Booking::STATUS_CANCELLED,
            ])],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);

        $query = $provider->bookings()->with(['service', 'providerProfile'])->latest();
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return BookingResource::collection($query->paginate($filters['per_page'] ?? 12));
    }

    public function showBooking(Request $request, string $reference): BookingResource
    {
        $provider = $this->approvedProviderFor($request);
        $booking = $provider->bookings()
            ->with(['service', 'providerProfile'])
            ->where('reference', $reference)
            ->firstOrFail();

        return new BookingResource($booking);
    }

    public function decideBooking(
        ProviderBookingDecisionRequest $request,
        string $reference,
    ): BookingResource {
        $booking = $this->workflow->decide(
            $this->approvedProviderFor($request),
            $reference,
            $request->validated('decision'),
        );

        return new BookingResource($booking);
    }

    public function updateBookingStatus(
        UpdateProviderBookingStatusRequest $request,
        string $reference,
    ): BookingResource {
        $booking = $this->workflow->updateProviderStatus(
            $this->approvedProviderFor($request),
            $reference,
            $request->validated('status'),
        );

        return new BookingResource($booking);
    }

    private function providerFor(Request $request): ProviderProfile
    {
        return $request->user()->providerProfile()
            ->with(['user', 'services.category'])
            ->firstOrFail();
    }

    private function approvedProviderFor(Request $request, bool $lock = false): ProviderProfile
    {
        $query = $request->user()->providerProfile();
        if ($lock) {
            $query->lockForUpdate();
        }
        $provider = $query->firstOrFail();
        abort_unless(
            $provider->approval_status === 'approved' && $provider->is_active,
            403,
            'Provider approval is required for this action.',
        );

        return $provider;
    }
}
