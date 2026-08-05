# 1. On part d'une image officielle qui contient déjà PHP 8.2
FROM php:8.2-fpm

# 2. On installe les outils système et bibliothèques nécessaires
RUN apt-get update && apt-get install -y \
    git \
    curl \
    zip \
    unzip \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    && rm -rf /var/lib/apt/lists/*

# 3. On installe les extensions PHP dont Laravel a besoin
RUN docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd

# 4. On installe Composer (gestionnaire de dépendances PHP)
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# 5. On définit le dossier de travail dans le conteneur
WORKDIR /var/www

# 6. On copie tout notre code dans le conteneur
COPY . .

# 7. On installe les dépendances PHP du projet
RUN composer install --no-interaction --optimize-autoloader

# 8. On donne les bons droits aux dossiers que Laravel doit écrire
RUN chown -R www-data:www-data /var/www/storage /var/www/bootstrap/cache

# 9. Le conteneur écoutera sur le port 9000 (PHP-FPM)
EXPOSE 9000

# 10. Commande lancée au démarrage du conteneur
CMD ["php-fpm"]
