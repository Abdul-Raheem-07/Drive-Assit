<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Bookings\CancelBookingRequest;
use App\Http\Requests\Bookings\StoreBookingRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Services\BookingWorkflowService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class BookingController extends Controller
{
    public function __construct(private readonly BookingWorkflowService $workflow) {}

    public function index(Request $request): AnonymousResourceCollection
    {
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

        $query = $request->user()->bookings()
            ->with(['service', 'providerProfile'])
            ->latest();

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return BookingResource::collection($query->paginate($filters['per_page'] ?? 12));
    }

    public function store(StoreBookingRequest $request): \Illuminate\Http\JsonResponse
    {
        $booking = $this->workflow->create($request->user(), $request->validated());

        return (new BookingResource($booking))
            ->additional(['message' => 'Booking request submitted.'])
            ->response()
            ->setStatusCode(201);
    }

    public function show(Request $request, string $reference): BookingResource
    {
        $booking = $request->user()->bookings()
            ->with(['service', 'providerProfile'])
            ->where('reference', $reference)
            ->firstOrFail();

        return new BookingResource($booking);
    }

    public function cancel(CancelBookingRequest $request, string $reference): BookingResource
    {
        $booking = $this->workflow->cancel(
            $request->user(),
            $reference,
            $request->validated('reason'),
        );

        return new BookingResource($booking);
    }
}
