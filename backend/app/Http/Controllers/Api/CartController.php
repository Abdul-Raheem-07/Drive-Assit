<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cart\MergeCartRequest;
use App\Http\Requests\Cart\SaveCartItemRequest;
use App\Http\Resources\CartResource;
use App\Models\Cart;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function __construct(private readonly CartService $carts) {}

    public function show(Request $request): JsonResponse
    {
        return $this->cartResponse($this->carts->show($request->user()));
    }

    public function add(SaveCartItemRequest $request): JsonResponse
    {
        $cart = $this->carts->add(
            $request->user(),
            $request->validated('product_id'),
            $request->validated('quantity'),
        );

        return $this->cartResponse($cart, 201);
    }

    public function merge(MergeCartRequest $request): JsonResponse
    {
        return $this->cartResponse($this->carts->merge($request->user(), $request->validated('items')));
    }

    public function update(SaveCartItemRequest $request, string $product): JsonResponse
    {
        $cart = $this->carts->setQuantity(
            $request->user(),
            $product,
            $request->validated('quantity'),
        );

        return $this->cartResponse($cart);
    }

    public function remove(Request $request, string $product): JsonResponse
    {
        return $this->cartResponse($this->carts->remove($request->user(), $product));
    }

    public function clear(Request $request): JsonResponse
    {
        return $this->cartResponse($this->carts->clear($request->user()));
    }

    private function cartResponse(Cart $cart, int $status = 200): JsonResponse
    {
        return response()->json(['data' => (new CartResource($cart))->resolve(request())], $status);
    }
}
