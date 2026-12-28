FROM dunglas/frankenphp:php8.3
RUN install-php-extensions pdo_mysql zip opcache
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /app
COPY . .
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader \
    && mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache
CMD ["sh", "-c", "php artisan config:cache && exec frankenphp php-server --listen :${PORT:-8080} --root public"]
