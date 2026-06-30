# Cerner SMART v2 Authentication Flow

This project demonstrates system-to-system authentication with Cerner's FHIR API using SMART v2 protocol with JWT-based client authentication.

## 🚀 Quick Run

```bash
node cerner-auth.js
```

## 📋 Prerequisites

- **Node.js** (v14 or higher)
- Cerner Code Console account with registered application
- Private/Public key pair registered in Cerner Code Console

## 📁 Files Overview

- **`cerner-smart-v2-auth.js`** - Core authentication module with utility functions
- **`cerner-auth.js`** - Simple script to get an access token

## 🚀 Quick Start

### 1. Install Dependencies

No external dependencies required - uses only Node.js built-in modules:

- `crypto` - for JWT signing
- `https` - for API requests
- `util` - for utilities

### 2. Configure Your Credentials

Before running, update the following in both files:

**In `cerner-smart-v2-auth.js`:**

```javascript
const CONFIG = {
  CLIENT_ID: "your-client-id",
  TENANT_ID: "your-tenant-id",
  KEY_ID: "your-key-id",
  TOKEN_URL: "your-token-url",
  FHIR_BASE_URL: "your-fhir-base-url",
};

const PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----
your-private-key-here
-----END PRIVATE KEY-----`;
```

**In `cerner-auth.js`:**

```javascript
const PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----
your-private-key-here
-----END PRIVATE KEY-----`;

const KEY_ID = "your-key-id";
```

⚠️ **Security Warning:** Never commit private keys to version control. Consider using environment variables or secure key management systems in production.

### 3. Run the Script

```bash
node cerner-auth.js
```

This will authenticate and display your access token.

## 🎯 Running the Scripts

### Option 1: Get Access Token (Simple)

Run the basic authentication script:

```bash
node cerner-auth.js
```

This will:

- Generate a JWT assertion
- Request an access token
- Display the token details including:
  - Access token
  - Token type
  - Expiration time
  - Granted scopes

**Output:**

```
🔐 Generating Access Token...

Using Tenant: ec2458f2-1e24-41c8-b71b-0e701af7583d
Using Client: c9e57141-8f1d-4da3-b1c9-a1d310d9c6f5
Using Key ID: b23a689e-672f-4c5a-9cdd-0f4d9dd0def7

========================================
✅ ACCESS TOKEN RECEIVED
========================================

Access Token: eyJraWQiOiI...
Token Type: bearer
Expires In: 570 seconds
Scope: system/Patient.rs system/Patient.crus...
```

### Option 2: Full Authentication Module

The `cerner-smart-v2-auth.js` file contains multiple examples. Uncomment the desired example at the bottom of the file:

#### Example 1: Generate RSA Key Pair

```javascript
// Uncomment this line:
example1_GenerateKeys();
```

```bash
node cerner-smart-v2-auth.js
```

#### Example 2: Authenticate and Get Token

```javascript
// Uncomment this line:
example2_AuthenticateOnly().catch(console.error);
```

```bash
node cerner-smart-v2-auth.js
```

#### Example 3: Fetch Patient Data

```javascript
// Uncomment this line:
example3_AuthenticateAndFetchPatient().catch(console.error);
```

```bash
node cerner-smart-v2-auth.js
```

#### Example 5: Search Patients

```javascript
// Uncomment this line:
example5_SearchPatients().catch(console.error);
```

```bash
node cerner-smart-v2-auth.js
```

#### Example 6: Create New Patient

```javascript
// Uncomment this line:
example6_CreatePatient().catch(console.error);
```

```bash
node cerner-smart-v2-auth.js
```

## 🔑 Key Generation

If you need to generate a new RSA key pair:

1. Uncomment `example1_GenerateKeys()` in `cerner-smart-v2-auth.js`
2. Run: `node cerner-smart-v2-auth.js`
3. Save the private key securely
4. Upload the public key (in JWK format) to Cerner Code Console

## 📚 Available Functions

The `cerner-smart-v2-auth.js` module exports:

- `generateKeyPair()` - Generate RSA key pair
- `publicKeyToJWK()` - Convert public key to JWK format
- `createClientAssertion()` - Create JWT for authentication
- `getAccessToken()` - Get OAuth access token
- `getWellKnownConfig()` - Fetch SMART configuration
- `fhirRequest()` - Make FHIR API requests
- `createPatient()` - Create new patient resource
- `authenticateAndFetch()` - Complete auth flow

## 🔒 Scopes

The following scopes are configured by default:

- `system/Patient.rs` - Read and search patients
- `system/Patient.c` - Create patients
- `system/Patient.u` - Update patients
- `system/DocumentReference.*` - Document operations
- `system/Practitioner.rs` - Read practitioners
- `system/Appointment.*` - Appointment operations
- `system/Slot.*` - Slot operations

Modify scopes in the `getAccessToken()` function call as needed.

## 🐛 Troubleshooting

### Invalid Client Assertion

- Verify your private key matches the public key registered in Cerner Code Console
- Check that KEY_ID matches the one in Cerner Code Console
- Ensure token URL is correct for your tenant

### Insufficient Scope

- Verify requested scopes are enabled in Cerner Code Console
- Check that scopes match exactly (case-sensitive)

### Token Expired

- Tokens expire after ~10 minutes
- Request a new token for each session

## 📖 Additional Resources

- [Cerner FHIR Documentation](https://fhir.cerner.com/)
- [SMART on FHIR Specification](http://hl7.org/fhir/smart-app-launch/)
- [Cerner Code Console](https://code-console.cerner.com/)

## ⚠️ Important Notes

1. **Private Keys**: Never commit private keys to version control
2. **Sandbox Environment**: Current configuration uses Cerner sandbox environment
3. **Token Lifetime**: Access tokens expire - implement token refresh logic for production
4. **Rate Limiting**: Be mindful of API rate limits in production use
5. **FHIR Compliance**: Ensure patient resources follow FHIR R4 specification

## 🏃‍♂️ Default Execution

By default, running `cerner-smart-v2-auth.js` will:

1. Fetch the well-known SMART configuration
2. Authenticate and get an access token
3. Fetch patient data for patient ID `12724066` (sandbox test patient)

To change this behavior, modify the last line in `cerner-smart-v2-auth.js`.
