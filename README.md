# Application de Détection de Plagiat

Stack : React.js + Laravel + MySQL + JWT

## Démarrage rapide (Docker)

```bash
docker-compose up --build
```

- Frontend : http://localhost:5173
- Backend API : http://localhost:8000/api

## Démarrage manuel

### Backend
```bash
cd backend
cp .env.example .env          # Configurer DB_HOST, DB_DATABASE, etc.
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve
# Dans un second terminal :
php artisan queue:work         # Pour les jobs de plagiat asynchrones
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Comptes de test (après seed)

| Rôle          | Email              | Mot de passe |
|---------------|--------------------|--------------|
| DA            | da@test.com        | password     |
| Coordonnateur | coord@test.com     | password     |
| Étudiant      | etudiant@test.com  | password     |

## Endpoints API principaux

| Méthode | Endpoint                          | Description                  |
|---------|-----------------------------------|------------------------------|
| POST    | /api/auth/login                   | Connexion                    |
| POST    | /api/auth/register                | Inscription                  |
| GET     | /api/auth/me                      | Profil connecté              |
| GET     | /api/themes                       | Liste des thèmes             |
| POST    | /api/themes                       | Soumettre un thème           |
| PUT     | /api/themes/{id}/statut           | Valider/Rejeter un thème     |
| GET     | /api/rapports                     | Liste des rapports           |
| POST    | /api/rapports                     | Soumettre un rapport         |
| GET     | /api/rapports/{id}                | Détail + rapport de plagiat  |
| PUT     | /api/rapports/{id}/statut         | Valider/Rejeter un rapport   |
| POST    | /api/rapports/{id}/note           | Attribuer une note finale    |
| GET     | /api/sessions-depot               | Liste des sessions           |
| POST    | /api/sessions-depot               | Créer une session (DA)       |
| PATCH   | /api/sessions-depot/{id}/toggle   | Ouvrir/Fermer une session    |

## Architecture

```
Projet-tutoré-V/
├── backend/                    # Laravel API
│   ├── app/
│   │   ├── Models/             # User, Etudiant, Theme, Rapport, ...
│   │   ├── Http/Controllers/Api/
│   │   ├── Services/PlagiatService.php   # Algo cosinus + shingling
│   │   └── Jobs/               # TestPlagiatRapportJob, TestPlagiatThemeJob
│   ├── database/migrations/
│   └── routes/api.php
└── frontend/                   # React + Vite
    └── src/
        ├── context/AuthContext.jsx
        ├── services/api.js
        ├── hooks/useApiData.js
        ├── components/ProtectedRoute.jsx
        └── pages/              # Login, Dashboard, Soumissions, Rapports...
```

## Algorithme de détection de plagiat

Implémentation locale en deux étapes :
1. **Shingling** (k=3) : découpe le texte en n-grammes de mots
2. **Similarité cosinus** : compare les vecteurs de shingles entre documents

Le seuil d'alerte est à **25%** (orange) et **50%** (rouge).
Les tests sont exécutés de façon **asynchrone** via Laravel Queues.
