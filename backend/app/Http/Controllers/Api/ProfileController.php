<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;

class ProfileController extends Controller
{
    public function show(UpdateProfileRequest $request): JsonResponse
    {
        return response()->json([
            'data' => new UserResource($request->user()->load('providerProfile')),
        ]);
    }

    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        $attributes = $request->validated();
        $userAttributes = array_intersect_key($attributes, array_flip(['name', 'email', 'phone']));

        if (isset($userAttributes['email']) && $userAttributes['email'] !== $user->email) {
            $user->email_verified_at = null;
        }

        if ($userAttributes !== []) {
            $user->fill($userAttributes)->save();
        }

        if (isset($attributes['provider_profile'])) {
            $user->providerProfile()->update($attributes['provider_profile']);
        }

        return response()->json([
            'data' => new UserResource($user->load('providerProfile')),
            'message' => 'Profile updated successfully.',
        ]);
    }
}
