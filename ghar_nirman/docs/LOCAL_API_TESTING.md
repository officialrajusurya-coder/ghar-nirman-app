# Local API testing

## 1. Start PostgreSQL
From the project root:
```bash
docker compose up -d
```
Set `backend/.env`:
```env
PORT=4000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ghar_nirman?schema=public"
JWT_SECRET="local-testing-secret-change-before-deployment"
UPLOAD_DIR="./uploads"
MAX_UPLOAD_MB=20
CORS_ORIGIN="*"
```

## 2. Install and initialise API
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed:materials
npm run seed:demo
npm run dev
```
Health check: `http://localhost:4000/api/health`

## 3. Test with Postman
Import both JSON files from `postman/`:
- `GHAR_NIRMAN_Local_API.postman_collection.json`
- `GHAR_NIRMAN_Local.postman_environment.json`

Select the `GHAR NIRMAN Local` environment. Run Health check, then Login — Homeowner.
The login request saves the JWT token automatically. Create a project and test
the other endpoints. Before submitting a quote, login as Contractor; before admin
overview, login as Admin. Each login replaces the collection token.

## Demo credentials — local testing only
| Role | Phone | Password |
|---|---|---|
| Homeowner | 9000000001 | GharTest@123 |
| Contractor | 9000000002 | GharTest@123 |
| Admin | 9000000003 | GharTest@123 |

These are intentionally predictable demo credentials. Never deploy them publicly.
Seeded supplier and rates are marked demo/test data and are not actual local market prices.

## Important
This starts the API on your own computer; it does not create a public internet URL.
Use HTTPS, real secrets, verified users, private file storage, rate limiting and
production database backups before public release.
