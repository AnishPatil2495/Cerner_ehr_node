# Cerner Node POC

Production-quality Node.js/Express REST API that integrates with Cerner (Oracle Health) EHR using SMART on FHIR Authorization Code Flow. All APIs are tested via Postman.

---

## Architecture

```
Routes → Controllers → Services → Cerner FHIR API
```

- **Routes** — map HTTP paths to controller functions
- **Controllers** — handle request/response, no business logic
- **Services** — all Cerner integration and FHIR mapping logic
- **Middleware** — auth guard, request logger, centralized error handler

---

## Folder Structure

```
cerner-node-poc/
├── src/
│   ├── config/
│   │   └── auth.js              OAuth config from env vars
│   ├── constants/
│   │   └── fhirCodes.js         LOINC codes for vitals/labs
│   ├── controllers/
│   │   ├── authController.js    login + callback handlers
│   │   └── patientController.js thin handlers for all patient endpoints
│   ├── middleware/
│   │   ├── authMiddleware.js    session token guard (401 if missing)
│   │   ├── errorHandler.js      centralized error response
│   │   └── requestLogger.js     logs every request + response time
│   ├── routes/
│   │   ├── authRoutes.js        GET /auth/login, /auth/callback
│   │   └── patientRoutes.js     GET /patient/*
│   ├── services/
│   │   ├── authService.js       OAuth URL builder + token exchange
│   │   ├── fhirClient.js        Axios FHIR client (auth, retry, logging)
│   │   ├── patientService.js
│   │   ├── allergyService.js
│   │   ├── medicationService.js
│   │   ├── conditionService.js
│   │   ├── observationService.js  (observations, vitals, labs)
│   │   ├── encounterService.js
│   │   ├── appointmentService.js
│   │   ├── diagnosticReportService.js
│   │   ├── procedureService.js
│   │   └── immunizationService.js
│   ├── utils/
│   │   ├── logger.js            Winston logger (console + file)
│   │   └── fhirMappers.js       Pure FHIR → simplified JSON mappers
│   ├── validators/
│   │   └── sessionValidator.js  Token expiry check
│   ├── app.js                   Express app setup
│   └── server.js                HTTP server entry point
├── .env.example
├── .eslintrc.json
├── .prettierrc
├── package.json
└── postman_collection.json
```

---

## Installation

```bash
cd cerner-node-poc
npm install
cp .env.example .env
# Fill in .env with your Cerner app credentials
```

---

## Running Locally

```bash
npm start
# or with auto-reload (Node 20+):
npm run dev
```

Server starts at `http://localhost:3000`.

---

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Port to listen on (default: 3000) |
| `CLIENT_ID` | Cerner app client ID from Code Console |
| `CLIENT_SECRET` | Cerner app client secret (if configured) |
| `REDIRECT_URI` | Must match exactly what's in Code Console |
| `AUTHORIZATION_URL` | Cerner tenant authorization endpoint |
| `TOKEN_URL` | Cerner tenant token endpoint |
| `FHIR_BASE_URL` | Cerner FHIR R4 base URL for the tenant |
| `SESSION_SECRET` | Secret for signing session cookies |

**Sandbox values** (pre-filled in `.env.example`) use tenant `ec2458f2-1e24-41c8-b71b-0e701af7583d`.

---

## OAuth Flow

```
1. Browser  →  GET /auth/login
               Server generates UUID state, stores in session
               Server redirects → Cerner authorization URL

2. User logs in at Cerner portal and approves scopes

3. Cerner   →  GET /auth/callback?code=...&state=...
               Server validates state (CSRF protection)
               Server POSTs code to TOKEN_URL
               Cerner returns: access_token, refresh_token,
                               expires_in, patient, encounter
               Tokens stored in server-side session

4. Client   →  GET /patient (or any /patient/* endpoint)
               Server reads access_token from session
               Server calls Cerner FHIR API with Bearer token
               Returns mapped, simplified JSON
```

---

## How to Test with Postman

1. Import `postman_collection.json` into Postman
2. Set collection variable `base_url` to `http://localhost:3000`
3. **Auth flow**: Open the **Auth > Login** request — click "Send", then follow the redirect in a browser to complete Cerner login. Your session cookie is set automatically.
4. Call any **Patient** request — the session cookie is sent automatically by Postman.

> **Note**: Postman must be configured to follow redirects and persist cookies for the session to work. Use Postman's built-in cookie jar.

---

## REST Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/auth/login` | Start OAuth flow (browser redirect) |
| `GET` | `/auth/callback` | OAuth callback handler |
| `GET` | `/patient` | Patient demographics |
| `GET` | `/patient/allergies` | Allergy intolerances |
| `GET` | `/patient/conditions` | Active & historical conditions |
| `GET` | `/patient/medications` | Medication requests |
| `GET` | `/patient/observations` | All observations |
| `GET` | `/patient/vitals` | Vital signs (BP, HR, Temp, etc.) |
| `GET` | `/patient/labs` | Lab results |
| `GET` | `/patient/appointments` | Appointments |
| `GET` | `/patient/encounters` | Encounters |
| `GET` | `/patient/immunizations` | Immunizations |
| `GET` | `/patient/procedures` | Procedures |

---

## FHIR Resources Used

| FHIR Resource | Endpoint |
|---|---|
| Patient | `/patient` |
| AllergyIntolerance | `/patient/allergies` |
| MedicationRequest | `/patient/medications` |
| Condition | `/patient/conditions` |
| Observation | `/patient/observations`, `/vitals`, `/labs` |
| Encounter | `/patient/encounters` |
| Appointment | `/patient/appointments` |
| DiagnosticReport | (via diagnosticReportService) |
| Procedure | `/patient/procedures` |
| Immunization | `/patient/immunizations` |

---

## Error Response Format

All errors return:

```json
{
  "success": false,
  "message": "Human-readable error",
  "details": "...",
  "status": 400
}
```

---

## Troubleshooting

**401 Unauthorized** — Session expired or not authenticated. Re-run the OAuth flow via `/auth/login`.

**400 Invalid OAuth state** — Cookie was lost or state mismatch. Clear cookies and retry.

**502 from Cerner** — FHIR API error. Check that scopes are approved in Cerner Code Console and the patient context was returned in the token response.

**Missing patientId** — Cerner returns `patient` in the token only if the app has `launch/patient` scope and the user selects a patient during login.

---

## Future Improvements

- Token refresh using `refresh_token` before expiry
- Redis session store for horizontal scaling
- Pagination support for large FHIR bundles
- Rate limiting middleware
- Unit and integration tests (Jest + nock)
- Docker support
- HTTPS / TLS termination
