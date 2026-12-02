<?php

namespace App\Models\Entities;

use Illuminate\Database\Eloquent\Model;

class LocalPriceListing extends Model
{
    protected $table = 'local_price_listings';

    protected $fillable = [
        'listing_number', 'location', 'type', 'subtype', 'view', 'has_lights',
        'width_m', 'height_m', 'monthly_rent', 'coordinates', 'client_name', 'ad_number',
        'measure', 'campaign', 'received_at', 'image_path',
    ];

    protected $casts = [
        'has_lights' => 'boolean',
        'width_m' => 'decimal:2',
        'height_m' => 'decimal:2',
        'monthly_rent' => 'decimal:2',
        'received_at' => 'date:Y-m-d',
    ];
}
