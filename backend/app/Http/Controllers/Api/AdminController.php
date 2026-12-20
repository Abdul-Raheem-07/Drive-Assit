<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveServiceRequest;
use App\Http\Requests\Admin\UpdateAdminBookingRequest;
use App\Http\Requests\Admin\UpdateAdminSettingsRequest;
use App\Http\Requests\Admin\UpdateAdminUserRequest;
use App\Http\Requests\Admin\UpdateProviderApprovalRequest;
use App\Http\Resources\AdminUserResource;
use App\Http\Resources\BookingResource;
use App\Http\Resources\OrderResource;
use App\Http\Resources\ProductResource;
use App\Http\Resources\ProviderResource;
use App\Http\Resources\ServiceResource;
use App\Models\Booking;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\User;
use App\Notifications\DriveAssistNotification;
use App\Services\BookingWorkflowService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    public function __construct(private readonly BookingWorkflowService $bookings) {}

    public function dashboard(): JsonResponse
    {
        $orders = Order::query();
        return response()->json([
            'data' => [
                'stats' => [
                    'total_users' => User::query()->count(),
                    'total_customers' => User::query()->where('role', User::ROLE_CUSTOMER)->count(),
                    'total_providers' => User::query()->where('role', User::ROLE_PROVIDER)->count(),
                    'pending_provider_approvals' => ProviderProfile::query()->where('approval_status', 'pending')->count(),
                    'total_products' => Product::query()->where('is_active', true)->count(),
                    'total_orders' => (clone $orders)->count(),
                    'pending_orders' => (clone $orders)->where('status', Order::STATUS_PENDING)->count(),
                    'total_bookings' => Booking::query()->count(),
                    'pending_bookings' => Booking::query()->where('status', Booking::STATUS_PENDING)->count(),
                    'revenue' => (float) (clone $orders)->where('status', Order::STATUS_DELIVERED)->sum('total'),
                    'low_stock_products' => Product::query()
                        ->where('is_active', true)
                        ->where('stock', '<=', config('commerce.low_stock_threshold', 5))
                        ->count(),
                    'currency' => 'PKR',
                ],
                'recent_orders' => OrderResource::collection(Order::query()->with(['items', 'user'])->latest()->limit(5)->get()),
                'recent_bookings' => BookingResource::collection(Booking::query()->with(['service', 'providerProfile', 'customer'])->latest()->limit(5)->get()),
                'recent_registrations' => AdminUserResource::collection(User::query()->latest()->limit(5)->get()),
            ],
            'definitions' => [
                'revenue' => 'Sum of totals for delivered orders only; cancelled and undelivered orders are excluded.',
            ],
        ]);
    }

    public function settings(Request $request): JsonResponse
    {
        $user = $request->user();
        return response()->json([
            'data' => [
                'name' => $user->name,
                'email' => $user->email,
                'notifications' => array_merge([
                    'newUsers' => true,
                    'newBookings' => true,
                    'lowStock' => false,
                ], $user->admin_preferences ?? []),
            ],
        ]);
    }

    public function updateSettings(UpdateAdminSettingsRequest $request): JsonResponse
    {
        $user = $request->user();
        $attributes = $request->validated();
        if ($attributes['email'] !== $user->email) {
            $user->email_verified_at = null;
        }
        $user->name = $attributes['name'];
        $user->email = $attributes['email'];
        $user->admin_preferences = $attributes['notifications'];
        $user->save();

        return $this->settings($request);
    }

    public function users(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'search' => ['sometimes', 'string', 'max:120'],
            'role' => ['sometimes', Rule::in([User::ROLE_CUSTOMER, User::ROLE_PROVIDER, User::ROLE_ADMIN])],
            'is_active' => ['sometimes', 'boolean'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);
        $query = User::query()->with('providerProfile')->latest();
        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(fn ($builder) => $builder
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%"));
        }
        if (! empty($filters['role'])) {
            $query->where('role', $filters['role']);
        }
        if (array_key_exists('is_active', $filters)) {
            $query->where('is_active', $filters['is_active']);
        }

        return AdminUserResource::collection($query->paginate($filters['per_page'] ?? 12));
    }

    public function updateUser(UpdateAdminUserRequest $request, int $user): AdminUserResource
    {
        $record = User::query()->whereKey($user)->firstOrFail();
        $attributes = $request->validated();
        if (($attributes['is_active'] ?? true) === false && $record->is($request->user())) {
            abort(422, 'You cannot deactivate your own administrator account.');
        }
        if (array_key_exists('email', $attributes) && $attributes['email'] !== $record->email) {
            $record->email_verified_at = null;
        }
        foreach (['name', 'email', 'phone'] as $field) {
            if (array_key_exists($field, $attributes)) {
                $record->{$field} = $attributes[$field];
            }
        }
        if (array_key_exists('is_active', $attributes)) {
            $record->is_active = $attributes['is_active'];
            if (! $record->is_active) {
                $record->tokens()->delete();
            }
        }
        $record->save();

        return new AdminUserResource($record->load('providerProfile'));
    }

    public function providers(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'search' => ['sometimes', 'string', 'max:120'],
            'category' => ['sometimes', 'string', 'max:100'],
            'status' => ['sometimes', Rule::in(['pending', 'approved', 'rejected', 'suspended'])],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);
        $query = ProviderProfile::query()->with(['user', 'services.category'])->withCount('bookings')->latest();
        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(fn ($builder) => $builder
                ->where('business_name', 'like', "%{$search}%")
                ->orWhere('slug', 'like', "%{$search}%")
                ->orWhereHas('user', fn ($user) => $user->where('email', 'like', "%{$search}%")));
        }
        if (! empty($filters['category'])) {
            $query->where('service_category', $filters['category']);
        }
        if (! empty($filters['status'])) {
            $query->where('approval_status', $filters['status']);
        }

        return ProviderResource::collection($query->paginate($filters['per_page'] ?? 12));
    }

    public function updateProviderApproval(
        UpdateProviderApprovalRequest $request,
        string $provider,
    ): ProviderResource {
        $record = ProviderProfile::query()->where('slug', $provider)->firstOrFail();
        $status = $request->validated('status');
        DB::transaction(function () use ($record, $status): void {
            $locked = ProviderProfile::query()->whereKey($record->id)->lockForUpdate()->firstOrFail();
            $locked->approval_status = $status;
            $locked->is_active = $status === 'approved';
            $locked->save();
            $locked->user?->notify(new DriveAssistNotification(
                'provider.'.$status,
                'Provider account status updated',
                'Your provider account status is now '.$status.'.',
                ['approval_status' => $status],
                '/provider/dashboard',
            ));
        });

        return new ProviderResource($record->fresh()->load(['user', 'services.category']));
    }

    public function services(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'search' => ['sometimes', 'string', 'max:120'],
            'category' => ['sometimes', 'string', 'max:100'],
            'is_active' => ['sometimes', 'boolean'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);
        $query = Service::query()->with('category')->with([
            'providers' => fn ($providers) => $providers->where('provider_services.is_active', true),
        ])->latest();
        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(fn ($builder) => $builder
                ->where('name', 'like', "%{$search}%")
                ->orWhere('description', 'like', "%{$search}%"));
        }
        if (! empty($filters['category'])) {
            $query->where('service_category_id', $filters['category']);
        }
        if (array_key_exists('is_active', $filters)) {
            $query->where('is_active', $filters['is_active']);
        }

        return ServiceResource::collection($query->paginate($filters['per_page'] ?? 12));
    }

    public function createService(SaveServiceRequest $request): JsonResponse
    {
        $attributes = $request->validated();
        $id = $this->uniqueServiceId($attributes['name']);
        $service = Service::query()->create(array_merge($attributes, ['id' => $id]));

        return response()->json([
            'data' => new ServiceResource($service->load(['category', 'providers'])),
            'message' => 'Service created.',
        ], 201);
    }

    public function updateService(SaveServiceRequest $request, string $service): ServiceResource
    {
        $record = Service::query()->whereKey($service)->firstOrFail();
        $record->fill($request->validated())->save();

        return new ServiceResource($record->load(['category', 'providers']));
    }

    public function deactivateService(string $service): JsonResponse
    {
        $record = Service::query()->whereKey($service)->firstOrFail();
        $record->update(['is_active' => false]);

        return response()->json(['data' => null, 'message' => 'Service deactivated; booking history is preserved.']);
    }

    public function bookings(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'search' => ['sometimes', 'string', 'max:120'],
            'status' => ['sometimes', Rule::in([
                Booking::STATUS_PENDING,
                Booking::STATUS_ACCEPTED,
                Booking::STATUS_REJECTED,
                Booking::STATUS_IN_PROGRESS,
                Booking::STATUS_COMPLETED,
                Booking::STATUS_CANCELLED,
            ])],
            'provider_id' => ['sometimes', 'string', 'exists:provider_profiles,slug'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);
        $query = Booking::query()->with(['service', 'providerProfile.user', 'customer'])->latest();
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (! empty($filters['provider_id'])) {
            $query->whereHas('providerProfile', fn ($provider) => $provider->where('slug', $filters['provider_id']));
        }
        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(fn ($builder) => $builder
                ->where('reference', 'like', "%{$search}%")
                ->orWhere('customer_name_snapshot', 'like', "%{$search}%")
                ->orWhere('provider_name_snapshot', 'like', "%{$search}%"));
        }

        return BookingResource::collection($query->paginate($filters['per_page'] ?? 12));
    }

    public function updateBooking(UpdateAdminBookingRequest $request, string $reference): BookingResource
    {
        $record = Booking::query()->where('reference', $reference)->firstOrFail();
        $booking = $this->bookings->cancelByAdmin(
            $record,
            $request->validated('cancellation_reason'),
        );

        return new BookingResource($booking);
    }

    private function uniqueServiceId(string $name): string
    {
        $base = Str::slug($name);
        $id = $base;
        $suffix = 2;
        while (Service::query()->whereKey($id)->exists()) {
            $id = $base.'-'.$suffix++;
        }

        return $id;
    }
}
