# ISET IT Support — ISETCare

Application de gestion du parc matériel, des incidents et de la maintenance préventive à l’ISET Radès (Tunisie).

## Structure

- `frontend/` — application React + TypeScript + Vite.
- `backend/` — API REST Spring Boot (Java 17, PostgreSQL, JWT).

## Démarrage local

### Backend

```powershell
cd backend
./mvnw spring-boot:run
```

API : `http://localhost:8081/api` — health check : `http://localhost:8081/api/health`.

Variables d’environnement possibles : `DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ORIGINS`, `GEMINI_API_KEY`.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Site : `http://localhost:5173`. La copie `frontend/.env.example` décrit les variables Vite ; `VITE_API_URL` pointe par défaut vers l’API locale.

## Commandes utiles

```powershell
# Front
npm run build      # type-check + build de production
npx tsc --noEmit   # vérification TypeScript seule

# Backend
./mvnw test
./mvnw package
```

## Notes

- Les montants sont exprimés en TND.
- Les suggestions de l’IA (catégorie, priorité, diagnostic, remplacement) restent des propositions à valider par un technicien ou un administrateur.
- Ce dépôt ne contient ni `node_modules`, ni `target`, ni fichiers d’environnement secrets.
