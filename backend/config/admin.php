<?php

return [
    'seed' => [
        'name' => env('ADMIN_SEED_NAME'),
        'email' => env('ADMIN_SEED_EMAIL'),
        'phone' => env('ADMIN_SEED_PHONE'),
        'password' => env('ADMIN_SEED_PASSWORD'),
    ],
    'test_accounts' => [
        'admin' => [
            'name' => env('DRIVE_ASSIST_TEST_ADMIN_NAME'),
            'email' => env('DRIVE_ASSIST_TEST_ADMIN_EMAIL'),
            'phone' => env('DRIVE_ASSIST_TEST_ADMIN_PHONE'),
            'password' => env('DRIVE_ASSIST_TEST_ADMIN_PASSWORD'),
        ],
        'customer' => [
            'name' => env('DRIVE_ASSIST_TEST_CUSTOMER_NAME'),
            'email' => env('DRIVE_ASSIST_TEST_CUSTOMER_EMAIL'),
            'phone' => env('DRIVE_ASSIST_TEST_CUSTOMER_PHONE'),
            'password' => env('DRIVE_ASSIST_TEST_CUSTOMER_PASSWORD'),
        ],
        'provider' => [
            'name' => env('DRIVE_ASSIST_TEST_PROVIDER_NAME'),
            'email' => env('DRIVE_ASSIST_TEST_PROVIDER_EMAIL'),
            'phone' => env('DRIVE_ASSIST_TEST_PROVIDER_PHONE'),
            'password' => env('DRIVE_ASSIST_TEST_PROVIDER_PASSWORD'),
            'business_name' => env('DRIVE_ASSIST_TEST_PROVIDER_BUSINESS_NAME'),
            'service_category' => env('DRIVE_ASSIST_TEST_PROVIDER_SERVICE_CATEGORY'),
            'address' => env('DRIVE_ASSIST_TEST_PROVIDER_ADDRESS'),
        ],
    ],
];
