# ISET IT Support — ISETCare

Application de gestion du parc matériel, des incidents et de la maintenance préventive à l’ISET Radès (Tunisie).

## Structure

- `frontend/` — application React + TypeScript + Vite.
- `backend/` — API REST Spring Boot (Java 17, PostgreSQL, JWT).
- `ai-service/` — modèle IA Python (Flask + scikit-learn) : prédiction catégorie/priorité/cause + chatbot.

## Démarrage local

### Service IA (modèle Python)

```powershell
cd ai-service
./lancer-ia.ps1            # crée le venv, installe les dépendances, entraîne et lance l'API sur le port 5001
./lancer-ia.ps1 -Entrainer # entraîne et affiche les résultats du modèle
```

API : `http://localhost:5001` — endpoints `/predire`, `/chat`, `/modele`, `/entrainer`, `/health`.

### Backend

```powershell
cd backend
./mvnw spring-boot:run
```

API : `http://localhost:8081/api` — health check : `http://localhost:8081/api/health`.

Le backend appelle automatiquement le service Python (`AI_URL`, par défaut `http://localhost:5001`) ; s'il est indisponible, l'analyse se fait par mots-clés (`RulesClassifier`).

Variables d’environnement possibles : `DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ORIGINS`, `AI_URL`, `AI_TRAIN_TOKEN`.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Site : `http://localhost:5173`. La copie `frontend/.env.example` décrit les variables Vite ; `VITE_API_URL` pointe par défaut vers l’API locale.

Le site ne contacte jamais le service Python directement : il passe par le backend Spring (`/api/ai/...`), qui relaie vers le modèle. Le menu **Modèle IA** (administrateur) permet de consulter le modèle et de le ré-entraîner avec la base.

## Commandes utiles

```powershell
# Front
npm run build      # type-check + build de production
npx tsc --noEmit   # vérification TypeScript seule

# Backend
./mvnw test
./mvnw package

# Modèle IA
# (dans ai-service) .\lancer-ia.ps1 -Entrainer   # entraînement + évaluation
```

## Notes

- Les montants sont exprimés en TND.
- Les suggestions de l’IA (catégorie, priorité, diagnostic, remplacement) restent des propositions à valider par un technicien ou un administrateur.
- Ce dépôt ne contient ni `node_modules`, ni `target`, ni fichiers d’environnement secrets.
