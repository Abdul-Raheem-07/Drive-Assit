<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Providers\StoreProviderUnavailabilityRequest;
use App\Http\Requests\Providers\UpdateProviderAvailabilityRequest;
use App\Models\Booking;
use App\Models\ProviderProfile;
use App\Models\ProviderUnavailability;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProviderAvailabilityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $provider = $this->providerFor($request);

        return response()->json([
            'data' => [
                'timezone' => config('app.timezone', 'Asia/Karachi'),
                'weekly_slots' => $provider->availabilitySlots()
                    ->where('is_active', true)
                    ->orderBy('weekday')
                    ->orderBy('start_time')
                    ->get(['id', 'weekday', 'start_time']),
                'blocks' => $provider->unavailabilities()
                    ->where('ends_at', '>', now('UTC')->toDateTimeString())
                    ->orderBy('starts_at')
                    ->get(['id', 'starts_at', 'ends_at', 'reason'])
                    ->map(fn (ProviderUnavailability $block) => [
                        'id' => $block->id,
                        'starts_at' => CarbonImmutable::parse($block->getRawOriginal('starts_at'), 'UTC')
                            ->setTimezone(config('app.timezone', 'Asia/Karachi'))
                            ->toIso8601String(),
                        'ends_at' => CarbonImmutable::parse($block->getRawOriginal('ends_at'), 'UTC')
                            ->setTimezone(config('app.timezone', 'Asia/Karachi'))
                            ->toIso8601String(),
                        'reason' => $block->reason,
                    ]),
            ],
        ]);
    }

    public function updateWeekly(UpdateProviderAvailabilityRequest $request): JsonResponse
    {
        $slots = $request->validated('weekly_slots');
        $uniqueSlots = collect($slots)
            ->map(fn (array $slot) => $slot['weekday'].'|'.$slot['start_time'])
            ->unique();

        if ($uniqueSlots->count() !== count($slots)) {
            throw ValidationException::withMessages([
                'weekly_slots' => ['A weekday and start time can only be listed once.'],
            ]);
        }

        DB::transaction(function () use ($request, $slots): void {
            $provider = $this->approvedProviderFor($request, true);
            $provider->availabilitySlots()->delete();
            $provider->availabilitySlots()->createMany(array_map(fn (array $slot) => [
                'weekday' => $slot['weekday'],
                'start_time' => $slot['start_time'],
                'is_active' => true,
            ], $slots));
        });

        return $this->index($request);
    }

    public function storeBlock(StoreProviderUnavailabilityRequest $request): JsonResponse
    {
        $attributes = $request->validated();
        $timezone = config('app.timezone', 'Asia/Karachi');
        $date = $attributes['date'];

        if ($attributes['all_day']) {
            $startsAt = CarbonImmutable::createFromFormat('!Y-m-d', $date, $timezone);
            $endsAt = $startsAt->addDay();
        } else {
            $startsAt = CarbonImmutable::createFromFormat(
                '!Y-m-d H:i',
                $date.' '.$attributes['start_time'],
                $timezone,
            );
            $endsAt = CarbonImmutable::createFromFormat(
                '!Y-m-d H:i',
                $date.' '.$attributes['end_time'],
                $timezone,
            );
        }

        if ($endsAt->lessThanOrEqualTo($startsAt)
            || $startsAt->lessThanOrEqualTo(CarbonImmutable::now($timezone))) {
            throw ValidationException::withMessages([
                'end_time' => ['Choose a future time range with an end after its start.'],
            ]);
        }

        $block = DB::transaction(function () use ($request, $startsAt, $endsAt, $attributes): ProviderUnavailability {
            $provider = $this->approvedProviderFor($request, true);
            $startsAtUtc = $startsAt->utc();
            $endsAtUtc = $endsAt->utc();
            $hasBooking = $provider->bookings()
                ->whereIn('status', [
                    Booking::STATUS_PENDING,
                    Booking::STATUS_ACCEPTED,
                    Booking::STATUS_IN_PROGRESS,
                ])
                ->where('starts_at', '<', $endsAtUtc->toDateTimeString())
                ->where('ends_at', '>', $startsAtUtc->toDateTimeString())
                ->exists();

            if ($hasBooking) {
                throw ValidationException::withMessages([
                    'date' => ['This period overlaps an existing booking and cannot be blocked.'],
                ]);
            }

            $hasBlock = $provider->unavailabilities()
                ->where('starts_at', '<', $endsAtUtc->toDateTimeString())
                ->where('ends_at', '>', $startsAtUtc->toDateTimeString())
                ->exists();

            if ($hasBlock) {
                throw ValidationException::withMessages([
                    'date' => ['This period is already marked unavailable.'],
                ]);
            }

            return $provider->unavailabilities()->create([
                'created_by' => $request->user()->id,
                'starts_at' => $startsAtUtc,
                'ends_at' => $endsAtUtc,
                'reason' => $attributes['reason'] ?? null,
            ]);
        });

        return response()->json([
            'data' => [
                'id' => $block->id,
                'starts_at' => $startsAt->toIso8601String(),
                'ends_at' => $endsAt->toIso8601String(),
                'reason' => $block->reason,
            ],
            'message' => 'Availability block added.',
        ], 201);
    }

    public function deleteBlock(Request $request, int $block): JsonResponse
    {
        DB::transaction(function () use ($request, $block): void {
            $provider = $this->approvedProviderFor($request, true);
            $record = $provider->unavailabilities()
                ->whereKey($block)
                ->where('starts_at', '>', now('UTC')->toDateTimeString())
                ->lockForUpdate()
                ->firstOrFail();
            $record->delete();
        });

        return response()->json(['data' => null, 'message' => 'Availability block removed.']);
    }

    private function providerFor(Request $request): ProviderProfile
    {
        return $request->user()->providerProfile()->firstOrFail();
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
            'Provider approval is required to manage availability.',
        );

        return $provider;
    }
}
