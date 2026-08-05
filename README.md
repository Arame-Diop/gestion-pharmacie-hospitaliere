# Application de Gestion de Pharmacie Hospitalière

Application web de gestion de pharmacie hospitalière, développée dans le cadre d'un projet de fin d'études, pour l'Hôpital Philippe Maguilène Senghor (Yoff, Dakar).

## Description

Cette application digitalise le circuit du médicament au sein de la pharmacie hospitalière. Elle relie les quatre acteurs du circuit : le médecin, le pharmacien, le caissier et l'administrateur. Chaque acteur dispose d'un espace et de fonctions adaptés à son rôle.

## Fonctionnalités

- Module Médecin : recherche du patient, enregistrement des consultations, prescription des ordonnances
- Module Pharmacien : gestion des médicaments, suivi du stock en temps réel, dispensation
- Module Caissier : recherche du bon de liaison, application des mutuelles, encaissement et génération de reçus
- Module Administrateur : gestion du personnel, gestion des mutuelles, tableau de bord

## Technologies utilisées

- Back-end : PHP, Laravel
- Front-end : JavaScript, React, Inertia.js
- Base de données : MySQL
- Modélisation : UML (PlantUML, draw.io)

## Sécurité

- Authentification par email et mot de passe (mots de passe hachés)
- Gestion des accès par rôle
- Application interne à l'hôpital (réseau local)

## Installation

1. Cloner le dépôt : git clone https://github.com/Arame-Diop/gestion-pharmacie-hospitali-re.git
2. Installer les dépendances PHP : composer install
3. Installer les dépendances JavaScript : npm install
4. Copier le fichier d'environnement : cp .env.example .env
5. Générer la clé de l'application : php artisan key:generate
6. Configurer la base de données dans le fichier .env, puis lancer les migrations : php artisan migrate --seed
7. Lancer l'application : php artisan serve (et npm run dev dans un autre terminal) 
