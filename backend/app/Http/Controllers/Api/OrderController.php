<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Orders\CheckoutRequest;
use App\Http\Requests\Orders\UpdateOrderStatusRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderWorkflowService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    public function __construct(private readonly OrderWorkflowService $workflow) {}

    public function checkout(CheckoutRequest $request): JsonResponse
    {
        $result = $this->workflow->checkout($request->user(), $request->validated());

        return response()->json([
            'data' => new OrderResource($result['order']),
            'message' => $result['replayed']
                ? 'This checkout request was already completed.'
                : 'Order created. Payment is due according to the selected method.',
            'payment_notice' => $result['order']->payment_method === 'demo'
                ? 'Demo payment status only; no financial transaction occurred.'
                : null,
        ], $result['replayed'] ? 200 : 201);
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'status' => ['sometimes', 'string', Rule::in([
                Order::STATUS_PENDING,
                Order::STATUS_CONFIRMED,
                Order::STATUS_PROCESSING,
                Order::STATUS_SHIPPED,
                Order::STATUS_DELIVERED,
                Order::STATUS_CANCELLED,
            ])],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);
        $query = $request->user()->orders()->with('items')->latest();
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return OrderResource::collection($query->paginate($filters['per_page'] ?? 12));
    }

    public function show(Request $request, string $reference): OrderResource
    {
        return new OrderResource(
            $request->user()->orders()->with('items')->where('reference', $reference)->firstOrFail(),
        );
    }

    public function cancel(Request $request, string $reference): OrderResource
    {
        return new OrderResource($this->workflow->cancelCustomerOrder($request->user(), $reference));
    }

    public function adminIndex(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'status' => ['sometimes', 'string', Rule::in([
                Order::STATUS_PENDING,
                Order::STATUS_CONFIRMED,
                Order::STATUS_PROCESSING,
                Order::STATUS_SHIPPED,
                Order::STATUS_DELIVERED,
                Order::STATUS_CANCELLED,
            ])],
            'search' => ['sometimes', 'string', 'max:120'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);
        $query = Order::query()->with(['items', 'user'])->latest();
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(fn ($builder) => $builder
                ->where('reference', 'like', "%{$search}%")
                ->orWhere('customer_name', 'like', "%{$search}%")
                ->orWhere('customer_email', 'like', "%{$search}%"));
        }

        return OrderResource::collection($query->paginate($filters['per_page'] ?? 12));
    }

    public function adminUpdate(UpdateOrderStatusRequest $request, string $order): OrderResource
    {
        $record = Order::query()->where('reference', $order)->firstOrFail();

        return new OrderResource($this->workflow->updateStatus($record, $request->validated('status')));
    }
}
