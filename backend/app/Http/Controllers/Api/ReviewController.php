<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateReviewStatusRequest;
use App\Http\Requests\Reviews\StoreReviewRequest;
use App\Http\Requests\Reviews\UpdateReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Models\Booking;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProviderProfile;
use App\Models\Review;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ReviewController extends Controller
{
    public function publicForProduct(string $product): JsonResponse
    {
        $record = Product::query()->whereKey($product)->firstOrFail();
        $reviews = $record->reviews()->where('status', Review::STATUS_APPROVED)->with('user')->latest()->paginate(10);

        return $this->withStatistics($reviews, $record->reviews()->where('status', Review::STATUS_APPROVED));
    }

    public function publicForProvider(string $provider): JsonResponse
    {
        $record = ProviderProfile::query()->where('slug', $provider)->firstOrFail();
        $reviews = $record->reviews()->where('status', Review::STATUS_APPROVED)->with(['user', 'service'])->latest()->paginate(10);

        return $this->withStatistics($reviews, $record->reviews()->where('status', Review::STATUS_APPROVED));
    }

    public function publicForService(string $service): JsonResponse
    {
        $record = Service::query()->whereKey($service)->firstOrFail();
        $reviews = $record->reviews()->where('status', Review::STATUS_APPROVED)->with(['user', 'providerProfile'])->latest()->paginate(10);

        return $this->withStatistics($reviews, $record->reviews()->where('status', Review::STATUS_APPROVED));
    }

    public function store(StoreReviewRequest $request): JsonResponse
    {
        $attributes = $request->validated();
        $review = DB::transaction(function () use ($request, $attributes): Review {
            $customer = \App\Models\User::query()->whereKey($request->user()->id)->lockForUpdate()->firstOrFail();
            if (! empty($attributes['product_id'])) {
                $product = Product::query()->whereKey($attributes['product_id'])->lockForUpdate()->firstOrFail();
                if ($customer->reviews()->where('product_id', $product->id)->exists()) {
                    throw ValidationException::withMessages([
                        'product_id' => ['You have already reviewed this product.'],
                    ]);
                }
                $eligible = $product->orderItems()
                    ->whereHas('order', fn ($order) => $order
                        ->where('user_id', $request->user()->id)
                        ->where('status', Order::STATUS_DELIVERED))
                    ->exists();
                if (! $eligible) {
                    throw ValidationException::withMessages([
                        'product_id' => ['A delivered order containing this product is required to review it.'],
                    ]);
                }

                return $customer->reviews()->create([
                    'product_id' => $product->id,
                    'rating' => $attributes['rating'],
                    'title' => $attributes['title'] ?? null,
                    'body' => $attributes['body'],
                    'status' => Review::STATUS_PENDING,
                ]);
            }

            $booking = $customer->bookings()
                ->where('reference', $attributes['booking_reference'])
                ->where('status', Booking::STATUS_COMPLETED)
                ->lockForUpdate()
                ->first();
            if (! $booking) {
                throw ValidationException::withMessages([
                    'booking_reference' => ['A completed booking owned by you is required to review a service.'],
                ]);
            }

            if ($customer->reviews()->where('booking_id', $booking->id)->exists()) {
                throw ValidationException::withMessages([
                    'booking_reference' => ['You have already reviewed this booking.'],
                ]);
            }

            return $customer->reviews()->create([
                'booking_id' => $booking->id,
                'provider_profile_id' => $booking->provider_profile_id,
                'service_id' => $booking->service_id,
                'rating' => $attributes['rating'],
                'title' => $attributes['title'] ?? null,
                'body' => $attributes['body'],
                'status' => Review::STATUS_PENDING,
            ]);
        });

        return response()->json([
            'data' => new ReviewResource($review->load(['user', 'product', 'booking', 'providerProfile', 'service'])),
            'message' => 'Review submitted for moderation.',
        ], 201);
    }

    public function mine(Request $request): AnonymousResourceCollection
    {
        return ReviewResource::collection(
            $request->user()->reviews()->with(['product', 'booking', 'providerProfile', 'service'])->latest()
                ->paginate($request->validate(['per_page' => ['sometimes', 'integer', 'min:1', 'max:50']])['per_page'] ?? 12),
        );
    }

    public function update(UpdateReviewRequest $request, int $review): ReviewResource
    {
        $record = $request->user()->reviews()->whereKey($review)->firstOrFail();
        $record->fill($request->validated());
        $record->status = Review::STATUS_PENDING;
        $record->save();

        return new ReviewResource($record->load(['user', 'product', 'booking', 'providerProfile', 'service']));
    }

    public function destroy(Request $request, int $review): JsonResponse
    {
        $request->user()->reviews()->whereKey($review)->firstOrFail()->delete();

        return response()->json(['data' => null, 'message' => 'Review deleted.']);
    }

    public function adminIndex(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'search' => ['sometimes', 'string', 'max:120'],
            'status' => ['sometimes', Rule::in([Review::STATUS_PENDING, Review::STATUS_APPROVED, Review::STATUS_HIDDEN])],
            'rating' => ['sometimes', 'integer', 'between:1,5'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);
        $query = Review::query()->with(['user', 'product', 'booking', 'providerProfile', 'service'])->latest();
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (! empty($filters['rating'])) {
            $query->where('rating', $filters['rating']);
        }
        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(fn ($builder) => $builder
                ->where('body', 'like', "%{$search}%")
                ->orWhereHas('user', fn ($user) => $user->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"))
                ->orWhereHas('providerProfile', fn ($provider) => $provider->where('business_name', 'like', "%{$search}%"))
                ->orWhereHas('product', fn ($product) => $product->where('name', 'like', "%{$search}%")));
        }

        return ReviewResource::collection($query->paginate($filters['per_page'] ?? 12));
    }

    public function moderate(UpdateReviewStatusRequest $request, int $review): ReviewResource
    {
        $record = Review::query()->whereKey($review)->firstOrFail();
        $record->update(['status' => $request->validated('status')]);

        return new ReviewResource($record->load(['user', 'product', 'booking', 'providerProfile', 'service']));
    }

    public function adminDestroy(int $review): JsonResponse
    {
        Review::query()->whereKey($review)->firstOrFail()->delete();

        return response()->json(['data' => null, 'message' => 'Review deleted.']);
    }

    private function withStatistics($reviews, $query): JsonResponse
    {
        $total = (clone $query)->count();
        $average = (clone $query)->avg('rating');
        $distribution = (clone $query)
            ->selectRaw('rating, COUNT(*) AS rating_count')
            ->groupBy('rating')
            ->pluck('rating_count', 'rating');

        return response()->json([
            'data' => ReviewResource::collection($reviews->getCollection()),
            'meta' => [
                'average_rating' => $total ? round((float) $average, 1) : null,
                'reviews_count' => $total,
                'rating_distribution' => $distribution,
                'pagination' => [
                    'current_page' => $reviews->currentPage(),
                    'last_page' => $reviews->lastPage(),
                    'per_page' => $reviews->perPage(),
                    'total' => $reviews->total(),
                ],
            ],
        ]);
    }
}
