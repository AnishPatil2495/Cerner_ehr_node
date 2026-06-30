You are a Senior Node.js Backend Engineer with extensive experience integrating EHR systems using SMART on FHIR and HL7 FHIR standards.

Your task is to build a production-quality Proof of Concept (POC) that integrates a Node.js backend with Cerner (Oracle Health) EHR using SMART on FHIR.

The project should only contain the backend. No frontend application should be created. All APIs will be tested using Postman.

=========================================================
OBJECTIVE
=========================================================

Build a REST API server that

- Authenticates with Cerner using SMART on FHIR OAuth2 Authorization Code Flow
- Retrieves patient clinical data from Cerner FHIR APIs
- Returns clean JSON responses
- Demonstrates a real-world Cerner integration architecture

This project should be structured so it could later become a production service.

=========================================================
TECH STACK
=========================================================

Use

- Node.js (latest LTS)
- Express
- Axios
- dotenv
- express-session (or another suitable token storage for POC)
- uuid
- Winston or Pino logging
- ESLint
- Prettier

Use JavaScript only (no TypeScript).

=========================================================
PROJECT STRUCTURE
=========================================================

Create a clean architecture.

cerner-node-poc

src/

config/

routes/

controllers/

services/

middleware/

utils/

constants/

validators/

app.js

server.js

package.json

README.md

.env.example

=========================================================
ARCHITECTURE
=========================================================

Use layered architecture

Routes

↓

Controllers

↓

Services

↓

Cerner API

Controllers should contain no business logic.

Services should contain all Cerner integration logic.

Create reusable Axios client.

Avoid duplicate code.

=========================================================
OAUTH IMPLEMENTATION
=========================================================

Implement SMART on FHIR Authorization Code Flow.

Endpoints

GET /auth/login

Redirects user to Cerner Authorization URL.

GET /auth/callback

Receives

code

state

Validates state.

Exchanges authorization code for access token.

Stores

access_token

refresh_token

expires_in

patient

encounter

Respond with successful authentication message.

=========================================================
FHIR RESOURCES
=========================================================

Implement services for

Patient

AllergyIntolerance

MedicationRequest

Condition

Observation

Encounter

Appointment

DiagnosticReport

Procedure

Immunization

Each resource should have

Service

Controller

Route

=========================================================
REST ENDPOINTS
=========================================================

GET /patient

GET /patient/allergies

GET /patient/conditions

GET /patient/medications

GET /patient/observations

GET /patient/vitals

GET /patient/labs

GET /patient/appointments

GET /patient/encounters

GET /patient/immunizations

GET /patient/procedures

=========================================================
FHIR RESPONSE MAPPING
=========================================================

Do not simply return raw FHIR resources.

Map responses into simplified JSON.

Example

Patient

Return

{
"id": "...",
"name": "...",
"gender": "...",
"birthDate": "...",
"mrn": "...",
"phone": "...",
"address": "...",
"language": "..."
}

For medications

Return

[
{
"name": "...",
"status": "...",
"intent": "...",
"authoredOn": "...",
"dosage": "...",
"requester": "..."
}
]

Do similar mappings for every resource.

=========================================================
VITALS
=========================================================

Create a dedicated endpoint

GET /patient/vitals

Extract only

Blood Pressure

Heart Rate

Respiratory Rate

Temperature

Height

Weight

BMI

Return a simplified object.

=========================================================
AXIOS CLIENT
=========================================================

Create reusable Cerner API client.

Automatically

Attach Bearer token

Handle errors

Retry transient failures

Return clean errors

=========================================================
ERROR HANDLING
=========================================================

Implement centralized error middleware.

Return consistent format

{
"success": false,
"message": "...",
"details": "...",
"status": 500
}

=========================================================
LOGGING
=========================================================

Use Winston or Pino.

Log

Incoming requests

Outgoing Cerner requests

Authentication

Errors

FHIR resource fetches

=========================================================
ENVIRONMENT VARIABLES
=========================================================

Create .env.example

PORT=

CLIENT_ID=

CLIENT_SECRET=

REDIRECT_URI=

AUTHORIZATION_URL=

TOKEN_URL=

FHIR_BASE_URL=

SESSION_SECRET=

=========================================================
SECURITY
=========================================================

Validate OAuth state.

Protect API endpoints.

Never expose client secret.

Never hardcode credentials.

Store configuration in environment variables.

=========================================================
POSTMAN
=========================================================

Generate a complete Postman collection containing

Authentication

Patient

Allergies

Conditions

Medications

Observations

Vitals

Labs

Appointments

Encounters

Procedures

Immunizations

=========================================================
README
=========================================================

Write a detailed README containing

Project overview

Architecture

Folder structure

Installation

Running locally

Environment variables

OAuth flow

How authentication works

How to test using Postman

FHIR resources used

Future improvements

Troubleshooting

=========================================================
CODE QUALITY
=========================================================

Follow SOLID principles.

Follow REST best practices.

Write modular code.

Use async/await.

Avoid callback hell.

Avoid duplicated logic.

Add comments only where necessary.

=========================================================
DELIVERABLES
=========================================================

Produce the project in phases.

Phase 1

Project initialization

Phase 2

Folder structure

Phase 3

OAuth implementation

Phase 4

FHIR service layer

Phase 5

REST API implementation

Phase 6

Error handling

Phase 7

Logging

Phase 8

README

Phase 9

Postman collection

Do NOT skip any phase.

Generate every file with complete code.

When generating code, clearly mention the file path before each file.

Continue until the entire project is complete.
