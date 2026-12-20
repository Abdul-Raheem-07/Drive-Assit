<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\ProviderProfile;
use App\Models\Service;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

class ProviderAvailabilityService
{
    public function timezone(): string
    {
        return config('app.timezone', 'Asia/Karachi');
    }

    public function serviceLink(ProviderProfile $provider, Service $service): ?Service
    {
        return $provider->services()
            ->where('services.id', $service->id)
            ->wherePivot('is_active', true)
            ->first();
    }

    public function availableSlots(
        ProviderProfile $provider,
        Service $service,
        string $date,
        ?int $ignoreBookingId = null,
    ): array {
        if ($provider->approval_status !== 'approved' || ! $provider->is_active) {
            return [];
        }

        $serviceLink = $this->serviceLink($provider, $service);
        if (! $serviceLink) {
            return [];
        }

        $timezone = $this->timezone();
        $localDate = CarbonImmutable::createFromFormat('!Y-m-d', $date, $timezone);
        $duration = (int) $serviceLink->pivot->duration_minutes;
        $price = (float) $serviceLink->pivot->price;
        $slots = $provider->availabilitySlots()
            ->where('weekday', $localDate->dayOfWeekIso)
            ->where('is_active', true)
            ->orderBy('start_time')
            ->get();

        return $slots->map(function ($slot) use (
            $date,
            $duration,
            $price,
            $timezone,
            $provider,
            $ignoreBookingId,
        ) {
            $time = substr((string) $slot->start_time, 0, 5);
            $start = CarbonImmutable::createFromFormat('!Y-m-d H:i', $date.' '.$time, $timezone);
            $end = $start->addMinutes($duration);

            if ($start->lessThanOrEqualTo(CarbonImmutable::now($timezone))
                || $this->isBlocked($provider, $start, $end)
                || $this->hasConflictingBooking($provider, $start, $end, $ignoreBookingId)) {
                return null;
            }

            return [
                'time' => $time,
                'starts_at' => $start,
                'ends_at' => $end,
                'duration_minutes' => $duration,
                'price' => $price,
                'currency' => 'PKR',
            ];
        })->filter()->values()->all();
    }

    public function hasAvailableSlot(
        ProviderProfile $provider,
        Service $service,
        string $date,
        string $time,
        ?int $ignoreBookingId = null,
    ): ?array {
        return collect($this->availableSlots($provider, $service, $date, $ignoreBookingId))
            ->firstWhere('time', $time);
    }

    private function isBlocked(
        ProviderProfile $provider,
        CarbonImmutable $start,
        CarbonImmutable $end,
    ): bool {
        return $provider->unavailabilities()
            ->where('starts_at', '<', $end->utc()->toDateTimeString())
            ->where('ends_at', '>', $start->utc()->toDateTimeString())
            ->exists();
    }

    private function hasConflictingBooking(
        ProviderProfile $provider,
        CarbonImmutable $start,
        CarbonImmutable $end,
        ?int $ignoreBookingId,
    ): bool {
        $query = Booking::query()
            ->where('provider_profile_id', $provider->id)
            ->whereIn('status', [
                Booking::STATUS_PENDING,
                Booking::STATUS_ACCEPTED,
                Booking::STATUS_IN_PROGRESS,
            ])
            ->where('starts_at', '<', $end->utc()->toDateTimeString())
            ->where('ends_at', '>', $start->utc()->toDateTimeString());

        if ($ignoreBookingId !== null) {
            $query->whereKeyNot($ignoreBookingId);
        }

        return $query->exists();
    }
}
