<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\User;
use App\Notifications\DriveAssistNotification;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class BookingWorkflowService
{
    public function __construct(private readonly ProviderAvailabilityService $availability) {}

    public function create(User $customer, array $attributes): Booking
    {
        return DB::transaction(function () use ($customer, $attributes): Booking {
            $provider = ProviderProfile::query()
                ->where('slug', $attributes['provider_id'])
                ->lockForUpdate()
                ->firstOrFail();
            $service = Service::query()->active()->whereKey($attributes['service_id'])->firstOrFail();

            if ($provider->approval_status !== 'approved' || ! $provider->is_active) {
                throw ValidationException::withMessages([
                    'provider_id' => ['This provider is not currently accepting bookings.'],
                ]);
            }

            $slot = $this->availability->hasAvailableSlot(
                $provider,
                $service,
                $attributes['date'],
                $attributes['time'],
            );

            if (! $slot) {
                throw ValidationException::withMessages([
                    'time' => ['The selected time is no longer available. Choose another slot.'],
                ]);
            }

            $providerService = $this->availability->serviceLink($provider, $service);
            if (! $providerService) {
                throw ValidationException::withMessages([
                    'service_id' => ['This provider does not offer the selected service.'],
                ]);
            }

            $booking = Booking::query()->create([
                'reference' => $this->newReference(),
                'customer_id' => $customer->id,
                'provider_profile_id' => $provider->id,
                'service_id' => $service->id,
                'service_name_snapshot' => $service->name,
                'provider_name_snapshot' => $provider->business_name,
                'provider_city_snapshot' => $provider->city,
                'customer_name_snapshot' => $customer->name,
                'customer_phone_snapshot' => $customer->phone,
                'vehicle_make' => $attributes['vehicle_make'],
                'vehicle_model' => $attributes['vehicle_model'],
                'vehicle_registration' => $attributes['vehicle_registration'] ?? null,
                'service_address' => $attributes['address'],
                'instructions' => $attributes['instructions'] ?? null,
                'price_snapshot' => $providerService->pivot->price,
                'currency' => 'PKR',
                'duration_minutes' => $providerService->pivot->duration_minutes,
                'starts_at' => $slot['starts_at']->utc(),
                'ends_at' => $slot['ends_at']->utc(),
                'timezone' => $this->availability->timezone(),
                'status' => Booking::STATUS_PENDING,
            ]);
            $provider->user?->notify(new DriveAssistNotification(
                'booking.requested',
                'New booking request',
                "A customer requested {$service->name}.",
                ['booking_reference' => $booking->reference],
                '/provider/dashboard',
            ));

            return $booking->load(['service', 'providerProfile']);
        });
    }

    public function cancel(User $customer, string $reference, ?string $reason): Booking
    {
        return DB::transaction(function () use ($customer, $reference, $reason): Booking {
            $booking = $customer->bookings()
                ->where('reference', $reference)
                ->lockForUpdate()
                ->firstOrFail();

            if ($booking->status !== Booking::STATUS_PENDING
                || $booking->startsAtInTimezone()->lessThanOrEqualTo(CarbonImmutable::now($booking->timezone))) {
                throw ValidationException::withMessages([
                    'status' => ['Only upcoming pending bookings can be cancelled by the customer.'],
                ]);
            }

            $booking->update([
                'status' => Booking::STATUS_CANCELLED,
                'cancellation_reason' => $reason,
            ]);
            $booking->providerProfile?->user?->notify(new DriveAssistNotification(
                'booking.cancelled',
                'Booking cancelled',
                "Booking {$booking->reference} was cancelled by the customer.",
                ['booking_reference' => $booking->reference],
                '/provider/dashboard',
            ));

            return $booking->load(['service', 'providerProfile']);
        });
    }

    public function decide(ProviderProfile $provider, string $reference, string $decision): Booking
    {
        return DB::transaction(function () use ($provider, $reference, $decision): Booking {
            $provider = ProviderProfile::query()->whereKey($provider->id)->lockForUpdate()->firstOrFail();
            $this->ensureApproved($provider);

            $booking = $provider->bookings()
                ->where('reference', $reference)
                ->lockForUpdate()
                ->firstOrFail();

            if ($booking->status !== Booking::STATUS_PENDING) {
                throw ValidationException::withMessages([
                    'decision' => ['Only pending bookings can be accepted or rejected.'],
                ]);
            }

            if ($decision === 'accept' && ! $this->availability->hasAvailableSlot(
                $provider,
                $booking->service,
                $booking->startsAtInTimezone()->format('Y-m-d'),
                $booking->startsAtInTimezone()->format('H:i'),
                $booking->id,
            )) {
                throw ValidationException::withMessages([
                    'decision' => ['This booking conflicts with another booking or availability block.'],
                ]);
            }

            $booking->update([
                'status' => $decision === 'accept' ? Booking::STATUS_ACCEPTED : Booking::STATUS_REJECTED,
            ]);
            $booking->customer?->notify(new DriveAssistNotification(
                'booking.decision',
                'Booking request updated',
                "Your booking {$booking->reference} was {$booking->status}.",
                ['booking_reference' => $booking->reference, 'status' => $booking->status],
                '/my-bookings/'.$booking->reference,
            ));

            return $booking->load(['service', 'providerProfile']);
        });
    }

    public function updateProviderStatus(ProviderProfile $provider, string $reference, string $status): Booking
    {
        return DB::transaction(function () use ($provider, $reference, $status): Booking {
            $provider = ProviderProfile::query()->whereKey($provider->id)->lockForUpdate()->firstOrFail();
            $this->ensureApproved($provider);

            $booking = $provider->bookings()
                ->where('reference', $reference)
                ->lockForUpdate()
                ->firstOrFail();

            $allowedNextStatuses = [
                Booking::STATUS_ACCEPTED => [Booking::STATUS_IN_PROGRESS],
                Booking::STATUS_IN_PROGRESS => [Booking::STATUS_COMPLETED],
            ];

            if (! in_array($status, $allowedNextStatuses[$booking->status] ?? [], true)) {
                throw ValidationException::withMessages([
                    'status' => ['The requested booking status transition is not allowed.'],
                ]);
            }

            $booking->update(['status' => $status]);
            $booking->customer?->notify(new DriveAssistNotification(
                'booking.status',
                'Booking status updated',
                "Your booking {$booking->reference} is now {$status}.",
                ['booking_reference' => $booking->reference, 'status' => $status],
                '/my-bookings/'.$booking->reference,
            ));

            return $booking->load(['service', 'providerProfile']);
        });
    }

    public function cancelByAdmin(Booking $booking, ?string $reason): Booking
    {
        return DB::transaction(function () use ($booking, $reason): Booking {
            ProviderProfile::query()->whereKey($booking->provider_profile_id)->lockForUpdate()->firstOrFail();
            $lockedBooking = Booking::query()->whereKey($booking->id)->lockForUpdate()->firstOrFail();

            if (! in_array($lockedBooking->status, [Booking::STATUS_PENDING, Booking::STATUS_ACCEPTED], true)) {
                throw ValidationException::withMessages([
                    'status' => ['Only pending or accepted bookings can be cancelled by an administrator.'],
                ]);
            }

            $lockedBooking->update([
                'status' => Booking::STATUS_CANCELLED,
                'cancellation_reason' => $reason,
            ]);
            $lockedBooking->customer?->notify(new DriveAssistNotification(
                'booking.cancelled',
                'Booking cancelled',
                "Booking {$lockedBooking->reference} was cancelled by an administrator.",
                ['booking_reference' => $lockedBooking->reference],
                '/my-bookings/'.$lockedBooking->reference,
            ));
            $lockedBooking->providerProfile?->user?->notify(new DriveAssistNotification(
                'booking.cancelled',
                'Booking cancelled',
                "Booking {$lockedBooking->reference} was cancelled by an administrator.",
                ['booking_reference' => $lockedBooking->reference],
                '/provider/dashboard',
            ));

            return $lockedBooking->load(['service', 'providerProfile']);
        });
    }

    private function ensureApproved(ProviderProfile $provider): void
    {
        if ($provider->approval_status !== 'approved' || ! $provider->is_active) {
            abort(403, 'Provider approval is required for this action.');
        }
    }

    private function newReference(): string
    {
        do {
            $reference = 'DA-'.now($this->availability->timezone())->format('ymd').'-'.Str::upper(Str::random(8));
        } while (Booking::query()->where('reference', $reference)->exists());

        return $reference;
    }
}
