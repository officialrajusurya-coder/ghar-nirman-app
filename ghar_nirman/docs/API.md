# API overview

All protected routes require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register homeowner/contractor |
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/projects/design-upload` | Any signed-in user | Upload PDF/image/DWG |
| POST | `/api/projects` | Homeowner | Create project + estimate + milestones |
| GET | `/api/projects/mine` | Signed-in | Owner projects / contractor open projects |
| GET | `/api/projects/:id` | Signed-in | Project details |
| PATCH | `/api/projects/:id/milestones/:milestoneId` | Contractor/Admin | Progress update |
| POST | `/api/quotes` | Contractor | Submit BOQ quotation |
| PATCH | `/api/quotes/:id/status` | Homeowner | Accept/reject quotation |
| GET | `/api/admin/overview` | Admin | Platform counts |
| PATCH | `/api/admin/contractors/:id/verify` | Admin | Verify contractor |

## Quote payload example
```json
{
  "projectId": "project-id",
  "validityDays": 15,
  "notes": "Includes labour and standard materials; exclusions listed below.",
  "items": [
    {"stage":"Foundation","description":"Excavation","quantity":120,"unit":"CFT","rate":35},
    {"stage":"RCC","description":"Concrete work","quantity":18,"unit":"CUM","rate":6500}
  ]
}
```

| GET | `/api/materials` | Public | Browse catalogue and current supplier-submitted rates |
| GET | `/api/materials/suppliers/nearby?district=Saran` | Public | Find listed suppliers in district; optional lat/lon sorts by distance |
| PUT | `/api/materials/prices/:materialId` | Contractor/Admin | Submit/update a supplier price (supplier profile must be admin-linked) |

Supplier directory entries and rates must be onboarded/verified. No shop or live price
is fabricated by the application. Supplier price records expose their update time.
