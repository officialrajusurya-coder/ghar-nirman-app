# GHAR NIRMAN — Construction Marketplace MVP

A runnable starter for a Bihar-first, India-wide house-construction marketplace.
Includes homeowner, contractor and admin workflows; design uploads; indicative
automatic estimates; contractor quotations; BOQ; milestones and progress updates.

## Project structure
- `backend/` — Node.js + Express REST API, Prisma schema (PostgreSQL), JWT auth,
  role-based routes, design upload, estimate and quotation endpoints.
- `mobile/` — Flutter app source. The same Flutter project targets Android and Web.
- `docs/` — API overview and production checklist.

## Requirements
- Node.js 20+
- PostgreSQL 15+
- Flutter 3.24+
- Android Studio (for Android builds)

## Run backend
```bash
cd backend
cp .env.example .env
# Set DATABASE_URL and JWT_SECRET in .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```
API defaults to `http://localhost:4000`; uploaded files are stored in `backend/uploads`.
For Android emulator use `http://10.0.2.2:4000`; for a physical phone use your
computer's LAN IP. Set `API_BASE_URL` in `mobile/lib/config.dart`.

## Run Flutter app
```bash
cd mobile
flutter pub get
flutter run -d chrome
# or
flutter run
```
To build Android:
```bash
flutter build apk --release
```
To build web:
```bash
flutter build web --release
```
Flutter generates platform folders with `flutter create .` if they are absent:
```bash
cd mobile
flutter create . --platforms=android,web
```

## MVP behavior
- Demo registration/login with role selection.
- Homeowner creates a project and enters plot/built-up area, floors and finish tier.
- Automatic estimate is an indicative area-rate estimate, not a certified BOQ.
- Homeowner submits project for contractor quotations.
- Contractors can view open projects and submit line-item quotations.
- Homeowner can compare quotations.
- Projects have stage milestones and progress updates.
- Admin API endpoints support user/project overview and verification status.

## Important production work
This is a functional MVP foundation, not a production-certified construction
costing or payments platform. Before public launch:
1. Add OTP provider, email verification, password reset and stronger KYC checks.
2. Have a licensed architect/structural engineer validate drawings and BOQs.
3. Replace indicative area-rate estimate with state/district-specific rate cards,
   measured quantities, wastage factors and GST rules.
4. Add malware scanning, private object storage, signed URLs and file-size limits.
5. Add audit logs, rate limiting, backups, monitoring, consent/privacy flows and
   Indian DPDP Act compliance review.
6. Integrate a payment gateway only after merchant onboarding and legal review.
7. Deploy API/database/storage with TLS, secrets management and disaster recovery.

## Seed roles
Register accounts using the app. The first account is not automatically admin.
Promote an administrator securely by setting `role=ADMIN` directly in the
database after deployment; never expose an open admin-registration endpoint.

## Material marketplace additions
- Material catalogue grouped by category and unit.
- Supplier directory filtered by district/state; distance sorting when coordinates are provided.
- Supplier-submitted price records, stock availability, minimum order and delivery charge fields.
- Flutter catalogue and shop-directory screen.
- Admin must onboard shops and seed the material catalogue; the app intentionally does not invent local shop names or live prices.

Run `npm run seed:materials` after migrations to load the starter material catalogue. This does not add fabricated shop prices or fake shop listings.

## API testing
See `docs/LOCAL_API_TESTING.md`. A local PostgreSQL Docker Compose file, Postman collection/environment and demo seed script are included. Demo accounts and prices are test-only; no public API URL is hosted by this source package.
