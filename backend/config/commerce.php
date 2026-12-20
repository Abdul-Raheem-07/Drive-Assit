<?php

return [
    'delivery_fee' => (int) env('COMMERCE_DELIVERY_FEE', 350),
    'low_stock_threshold' => (int) env('COMMERCE_LOW_STOCK_THRESHOLD', 5),
];
