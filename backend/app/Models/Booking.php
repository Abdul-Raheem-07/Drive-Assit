<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Carbon\CarbonImmutable;

class Booking extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_ACCEPTED = 'accepted';

    public const STATUS_REJECTED = 'rejected';

    public const STATUS_IN_PROGRESS = 'in_progress';

    public const STATUS_COMPLETED = 'completed';

    public const STATUS_CANCELLED = 'cancelled';

    protected $fillable = [
        'reference',
        'customer_id',
        'provider_profile_id',
        'service_id',
        'service_name_snapshot',
        'provider_name_snapshot',
        'provider_city_snapshot',
        'customer_name_snapshot',
        'customer_phone_snapshot',
        'vehicle_make',
        'vehicle_model',
        'vehicle_registration',
        'service_address',
        'instructions',
        'price_snapshot',
        'currency',
        'duration_minutes',
        'starts_at',
        'ends_at',
        'timezone',
        'status',
        'cancellation_reason',
    ];

    protected function casts(): array
    {
        return [
            'price_snapshot' => 'decimal:2',
            'starts_at' => 'immutable_datetime',
            'ends_at' => 'immutable_datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function providerProfile(): BelongsTo
    {
        return $this->belongsTo(ProviderProfile::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function startsAtInTimezone(): CarbonImmutable
    {
        return CarbonImmutable::parse($this->getRawOriginal('starts_at'), 'UTC')
            ->setTimezone($this->timezone);
    }

    public function endsAtInTimezone(): CarbonImmutable
    {
        return CarbonImmutable::parse($this->getRawOriginal('ends_at'), 'UTC')
            ->setTimezone($this->timezone);
    }
}
