<?php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    // FRONTEND_URL takes one origin or a comma-separated list, without paths.
    'allowed_origins' => array_values(array_filter([
        ...array_map(fn ($url) => rtrim(trim($url), '/'), explode(',', (string) env('FRONTEND_URL'))),
        'http://localhost:5173',
        'http://localhost:5174',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174',
    ])),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,
];