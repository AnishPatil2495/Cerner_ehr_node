/**
 * Cerner SMART v2 System-to-System Authentication
 * Uses JWKS (JSON Web Key Set) for asymmetric authentication
 */

const crypto = require("crypto");
const https = require("https");
const { promisify } = require("util");

// Configuration
const CONFIG = {
  CLIENT_ID: "c9e57141-8f1d-4da3-b1c9-a1d310d9c6f5",
  TENANT_ID: "ec2458f2-1e24-41c8-b71b-0e701af7583d", // Working Cerner Tenant ID
  KEY_ID: "f62d6664-30a3-41fd-99b7-4eee56e46ba9", // Your JWK kid
  TOKEN_URL:
    "https://authorization.cerner.com/tenants/ec2458f2-1e24-41c8-b71b-0e701af7583d/hosts/fhir-ehr-code.cerner.com/protocols/oauth2/profiles/smart-v1/token",
  FHIR_BASE_URL:
    "https://fhir-ehr-code.cerner.com/r4/ec2458f2-1e24-41c8-b71b-0e701af7583d", // Sandbox FHIR endpoint
};

// Private Key (Keep this secure - DO NOT commit to version control)
// const PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----
// MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDP7ZEzw9ejswhM
// h3A45wl6z5c96vk2yC2gzmpPgQAsofd2HW8yUAPP1L3WQKy3aWOP5qyrSfEmF/IZ
// FJkxq0nxftt1OrmRlO86xgkj62PrcYvp33Ee6DydSyrJolcnz45rsl5YyQr4ibvY
// MsGPzM9pvjQGONf8WFkt9NolhV6Tf7SwFjghGJmYTBbI75l4dd69NVq8NW4xrK0t
// 645oVJgL93MwnNPsM/V5Qogk16kwqxSnXRdZ9S8lZ9CRpe64M0rqtQYbtiwVlfsO
// GQAn7/gf2bFWACHXQ3ae88KMJS3DUKur9gJCDAobyOd7Tufvo988HzF8MEekRlkO
// 9aTFWCJdAgMBAAECggEACnQ4S7D6A4n5zdc1Zjb/fAQ552wL8Zwo5x/Zqnui5ZuT
// FIYwVAg/2NAqZz5DMMmErvR7E/WYwUCM9IPbm+qvwguNvxwfvlkNmhfg18R69phz
// 32NTjalBeusPkKmv1hmSYInMQoyBF7PdFOagYrl6aCee9/0dpttOSIg5+470DVhU
// J/uYwqnKB3mctuUUUHIcnA1dQMzKp7jSecJdLNI5cm/lHRcIRxOyFhOi9cimpa/H
// hsGyP74ml0oDC4ZIErh8SMwtW9DcbiPL9imisEeYmNkf47gDVGRE7qW3mOl01MfL
// CqyizLkeVb4cwiSQOef0p/lhUHKHJuWodcluBd6qxQKBgQDucKhc5/b25JdaD+xS
// huNlA2HDydx+ncoZU9b8rEe4iAKMEHswxlyOZA4JF21mG7pWoy3bbdoMdYOg1HGd
// qumPNbW7VC5Xa4aLRvPqaQ5Q5wpEgIePs0qwvh8LRElcxsg45Xe9wq9h6IisW3Ap
// 6fy5bb5IiNVV3x/cjDC5EWWr4wKBgQDfPalP0iUT9WKF1Ou4QfOqbUzsUax/qL9d
// 9xKN6cfcR1REg6U4swM1iDaDcsHxyccU/cvdGiWtBmUhtmtuuwuAGBkm4rTLzqLk
// FpQyu1z2W2fNa0WFwXzTou+7+JttrQEK3OTdIyVplw1haFVGGsV7bgkr749/D8A2
// yQM+46zMvwKBgQCuT+/Vk8MpNW4sai2jG3eL9k/3mVA3xFTl9TPbHnuEPPJXwQi+
// XJV3h0/3d4gDuMud4Md6fjGFIDftUMIKuNLsXiCQZXdHc5U1ptZUjR7pKC6Ka8gu
// 1q0IzsTVMMPNLolbhu3l7TjYA+4+ys4R5jxatw7/6gDEOU0Kp/ZKpZxFbwKBgA8c
// SV2Rx9i1/1k3tEzgifG7PD2yuY5aibl+g87/R/vtCBMrJf/Ufh8dfTMgjWgkVElj
// dG0e2/X+PNIvWs4/8uNUvj8XkU1KS1RNAvL8I6q5PSl2XVpUYnKg0MFUbpDZ6Pwn
// P4aIXnvrMYiqWztHjJ5yMES9DmV3V3dd285h8sxZAoGBAO5Og55ijz2822HTeaSt
// Yoz+K8YVTMJHPF1aCx0DVzAJkxmMfg3Pgaj4cG2A3rP2jrVwhFue9lWpyT0rLOq2
// O9ahWx7y+vOTCDDs6plFLBxL/IbjBaf/ubsyvODrrWJbP5fGdO73RNInpVsr0hf4
// 0fSMd6XhIH5GCS/ompWdbNxI
// -----END PRIVATE KEY-----`;

const PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----\nMIIEvwIBADANBgkqhkiG9w0BAQEFAASCBKkwggSlAgEAAoIBAQDw7VxOejFJTZ5G\nC8sR+dCT2dXwQtUbOMxfksUX9uZX10gqtSaeYY5fAD5FY9XRfr0ioPkEUPFVInEe\nCthl1F6/6s3pD2VDfjm1L13oH9BECeHkKv14QRDiVBoXey4HyTF4iqJB7hM93BMl\nqfsAKQ16KCAwgodEIbKPk33IJJGCUwmKiYgVb+BFTtaAgDAZlnYMu4kbRIz9ZIUR\nnJrG6jw3uvDyDArw3JugVqKgx32jf7PuWlBLy36sD73g8ixGtBBhueI27JKjVyNI\nnvQ5KMjgA0BVldlglwiMagJcHVwI/9H6Y3GoIEtGeFq9xSz9riIU4cMesyYhx4cZ\n220ITIXhAgMBAAECggEAAhtuWK6diJzH3QiYfyTQYeGoawp3mQ5KLc4PoJv3g+ZJ\nbpuw3bbgVxT+Rm63CZb2XiOap/KyCKbFZuANCFd3GG48HK0me2SSykKSu39vO7Ab\nMFrepocJp/QYuhK5CmcEYm+yd3mGxC5NAdHitMu3HyXTkb8LgjFaAaLWaVomBmXx\njc/gA52h+aybgJpaecGZF69Zp+PKkhGAjkYrreD7jlReB+PsHrKEgagn8VBOE9hv\nd7Y1mpcNIK74ZuYiuHTSVhhvQowAYbFJTttKvTKhKCyK9j5vBfnu/WTuAHJ2JOZH\nR4m1TPADvjBt12qLXTV7HY8PJyiGrRhWJJ5XKndNAQKBgQD61CvUa53uBu2ddBZm\n7gKKVCZUHUD9dNFdUjR8zESqo4ytF38JKNiw+40psDXSW0o7yIIJbyv4MBk8C3xa\nGDMc90M5d40jLF8tmqJcgX38G+0rkCuwWub+IDtfEk7XV2CLGFp5ez6ZiLlXmQTi\nD1pMq6DibXDtmAvleLaoxUWfYQKBgQD15O409ykGgwLvGAi4rgsR3WYv4293XeO+\nXD0RCGRVrOQal+KPHNcw4Z95HuhOn7a2FEqjrpRRe3HSQcAE42yGz7LSoH6lug4K\nGs6TT8Yb4ONbPOC0IV6ojIrpkzy11C+8bWpgwpVog+pD8gbDIKRcRjL3NKdtb9nW\n9yd8oxD2gQKBgQD1VyjT6rucQeyTcSQkY7PaZ/rhlYenImdS94BdfVPA8J4+BFh+\nthRV8Icf+rp6Wk7e8P24iqQga7OTFsz4Nulv8K8xe61ydQlXywP6pbJ8MTinvqnt\nIs0ETrSkBn1VhqLpCtYcMx+E/8YCV6r+DvRNQCbqsw+dZnZkatGHfQXfoQKBgQCu\nW9nJNuUhV+7RqUIt6kOxNEPMe0JD6xCdn/wxQrkaw1CvxrmA71trruEM2qyxa7D8\nZWETtaw4JwdrpvHIxZbj9Q0BK4sCau6fnaiTboK0q/+rZ3ySXgMoExhBTgVDjaUX\nwKIo4HFfPgL0kP7YiCHjyGdFQVHjWOen9XNLfrl9gQKBgQCLbmeS39WzcJj409mU\n/WZ+RqRqUozIuxVhxYAo+ggB7nzn3PQcvi7tbLSDUm3cDILvvXYrAUoZbssWu2dr\n6KkvB6FsFvkLPD0B+IbUkmuORoGie2V8bbT2hwgRQyIqlhLAE37xNDpH3xIyOXfA\nFe0X4lRuKx50uht41Lcfvdjiag==\n-----END PRIVATE KEY-----\n`;

// Public Key (for reference only - already registered in Cerner Code Console)
const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAz+2RM8PXo7MITIdwOOcJ
es+XPer5NsgtoM5qT4EALKH3dh1vMlADz9S91kCst2ljj+asq0nxJhfyGRSZMatJ
8X7bdTq5kZTvOsYJI+tj63GL6d9xHug8nUsqyaJXJ8+Oa7JeWMkK+Im72DLBj8zP
ab40BjjX/FhZLfTaJYVek3+0sBY4IRiZmEwWyO+ZeHXevTVavDVuMaytLeuOaFSY
C/dzMJzT7DP1eUKIJNepMKsUp10XWfUvJWfQkaXuuDNK6rUGG7YsFZX7DhkAJ+/4
H9mxVgAh10N2nvPCjCUtw1Crq_YCQgwKG8jne07n76PfPB8xfDBHpEZZDvWkxVgi
XQIDAQAB
-----END PUBLIC KEY-----`;

// JWK (JSON Web Key) - Already registered in Cerner Code Console
const JWK = {
  kty: "RSA",
  kid: "8487fd01-fb2a-4f24-85a8-183fbece0ef9",
  n: "_kXr1uy5m-Slmua95nLZF3aQ--BXOY77M68GIhEr2oFIPfblSKBK93HXr7IiZXOzlv2BBvs67rPRwGV7w5v5EXou_nHLa5HJZ0p3h4kOt2N7vNsGlQM6ffH6uS911kDQmHnbGrS95Sk9gs4JkgSaOqnJ-Eo16kZigzwB6m5EX419VM-3E3hz0ZWGSUVkXO_rJMAk2tl0M14seDDgAZ9ExSvetn9BHAgChqgZgwvhzUbT0DK37Z_QF9GkJQhQu7_bOTOOJXWasYv4fBkCQrwECwgubCggKDIyFQUgIwGBlE0xks9Wh_RQTsGG1OBpO9fIlquQ34ZGl3yKKwuKRcXtRw",
  e: "AQAB",
  alg: "RS384",
  use: "sig",
};

// URLs are pre-configured for Cerner Sandbox - no need to set them

/**
 * Generate RSA key pair (Run this once to generate your keys)
 * Save the private key securely and upload the public key to Cerner Code Console
 */
function generateKeyPair() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: "spki",
      format: "pem",
    },
    privateKeyEncoding: {
      type: "pkcs8",
      format: "pem",
    },
  });

  console.log("=== GENERATED KEYS ===");
  console.log("\nPrivate Key (Save this securely):");
  console.log(privateKey);
  console.log("\nPublic Key (Upload to Cerner Code Console):");
  console.log(publicKey);

  return { publicKey, privateKey };
}

/**
 * Convert public key to JWK format for Cerner registration
 */
function publicKeyToJWK(publicKeyPEM, keyId) {
  const publicKey = crypto.createPublicKey(publicKeyPEM);
  const jwk = publicKey.export({ format: "jwk" });

  return {
    kty: jwk.kty,
    n: jwk.n,
    e: jwk.e,
    alg: "RS384",
    use: "sig",
    kid: keyId,
  };
}

/**
 * Create JWT assertion for client authentication
 */
function createClientAssertion(privateKeyPEM, keyId) {
  const now = Math.floor(Date.now() / 1000);

  // JWT Header
  const header = {
    alg: "RS384",
    typ: "JWT",
    kid: keyId,
  };

  // JWT Claims
  const payload = {
    iss: CONFIG.CLIENT_ID, // Issuer
    sub: CONFIG.CLIENT_ID, // Subject
    aud: CONFIG.TOKEN_URL, // Audience (token endpoint)
    exp: now + 300, // Expiration (5 minutes)
    iat: now, // Issued at
    jti: crypto.randomUUID(), // Unique JWT ID
  };

  // Encode header and payload
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));

  // Create signature
  const signatureInput = `${encodedHeader}.${encodedPayload}`;
  const signature = crypto
    .createSign("RSA-SHA384")
    .update(signatureInput)
    .sign(privateKeyPEM, "base64");

  const encodedSignature = base64UrlEncode(Buffer.from(signature, "base64"));

  // Combine to form JWT
  return `${encodedHeader}.${encodedPayload}.${encodedSignature}`;
}

/**
 * Base64 URL encode (JWT standard)
 */
function base64UrlEncode(data) {
  const base64 = Buffer.from(data).toString("base64");
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

/**
 * Get access token using client credentials flow
 */
async function getAccessToken(
  privateKeyPEM = PRIVATE_KEY,
  keyId = CONFIG.KEY_ID,
  scopes = ["system/Patient.rs", "system/Patient.c", "system/Patient.u"],
) {
  const clientAssertion = createClientAssertion(privateKeyPEM, keyId);

  const postData = new URLSearchParams({
    grant_type: "client_credentials",
    client_assertion_type:
      "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
    client_assertion: clientAssertion,
    scope: scopes.join(" "),
  }).toString();

  const url = new URL(CONFIG.TOKEN_URL);

  const options = {
    hostname: url.hostname,
    path: url.pathname,
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "Content-Length": Buffer.byteLength(postData),
    },
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = "";

      res.on("data", (chunk) => {
        data += chunk;
      });

      res.on("end", () => {
        if (res.statusCode === 200) {
          resolve(JSON.parse(data));
        } else {
          reject(
            new Error(`Token request failed: ${res.statusCode} - ${data}`),
          );
        }
      });
    });

    req.on("error", reject);
    req.write(postData);
    req.end();
  });
}

/**
 * Fetch .well-known/smart-configuration
 */
async function getWellKnownConfig() {
  const wellKnownUrl = `${CONFIG.FHIR_BASE_URL}/.well-known/smart-configuration`;

  const url = new URL(wellKnownUrl);

  const options = {
    hostname: url.hostname,
    path: url.pathname,
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = "";

      res.on("data", (chunk) => {
        data += chunk;
      });

      res.on("end", () => {
        if (res.statusCode === 200) {
          const config = JSON.parse(data);
          console.log("\n📋 Well-Known SMART Configuration:");
          console.log(JSON.stringify(config, null, 2));
          resolve(config);
        } else {
          reject(
            new Error(
              `Well-known config request failed: ${res.statusCode} - ${data}`,
            ),
          );
        }
      });
    });

    req.on("error", reject);
    req.end();
  });
}

/**
 * Make FHIR API request
 */
async function fhirRequest(accessToken, resource, resourceId = null) {
  const path = resourceId
    ? `${CONFIG.FHIR_BASE_URL}/${resource}/${resourceId}`
    : `${CONFIG.FHIR_BASE_URL}/${resource}`;

  const url = new URL(path);

  const options = {
    hostname: url.hostname,
    path: url.pathname,
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/fhir+json",
    },
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = "";

      res.on("data", (chunk) => {
        data += chunk;
      });

      res.on("end", () => {
        if (res.statusCode === 200) {
          resolve(JSON.parse(data));
        } else {
          reject(new Error(`FHIR request failed: ${res.statusCode} - ${data}`));
        }
      });
    });

    req.on("error", reject);
    req.end();
  });
}

/**
 * Create a new patient using POST request
 */
async function createPatient(accessToken, patientData) {
  const url = new URL(`${CONFIG.FHIR_BASE_URL}/Patient`);

  const postData = JSON.stringify(patientData);

  const options = {
    hostname: url.hostname,
    path: url.pathname,
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/fhir+json",
      "Content-Type": "application/fhir+json",
      "Content-Length": Buffer.byteLength(postData),
    },
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = "";

      res.on("data", (chunk) => {
        data += chunk;
      });

      res.on("end", () => {
        if (res.statusCode === 201 || res.statusCode === 200) {
          console.log("\n✅ Patient created successfully!");
          console.log("Response Status:", res.statusCode);
          console.log(
            "Response Headers:",
            JSON.stringify(res.headers, null, 2),
          );

          // Extract Patient ID from Location header
          const location = res.headers.location;
          if (location) {
            const patientId = location.split("/").pop();
            console.log("\n📊 Created Patient ID:", patientId);
            console.log("Patient URL:", location);
          }

          // Parse response body if present
          if (data && data.trim().length > 0) {
            console.log("\n📋 Created Patient Response:");
            console.log(JSON.stringify(JSON.parse(data), null, 2));
            resolve(JSON.parse(data));
          } else {
            console.log("\n✨ Patient created (no response body returned)");
            resolve({
              status: "created",
              location: location,
              patientId: location ? location.split("/").pop() : null,
            });
          }
        } else {
          console.error("\n❌ Patient creation failed");
          console.error("Status Code:", res.statusCode);
          console.error(
            "Response Headers:",
            JSON.stringify(res.headers, null, 2),
          );
          console.error("Response Body:", data);
          reject(
            new Error(`Patient creation failed: ${res.statusCode} - ${data}`),
          );
        }
      });
    });

    req.on("error", reject);
    req.write(postData);
    req.end();
  });
}

/**
 * Complete authentication flow example
 */
async function authenticateAndFetch(patientId = null) {
  try {
    console.log("🔐 Creating JWT assertion...");

    // STEP 1: Get access token using configured private key
    // Note: Use the exact scopes configured in Cerner Code Console
    const tokenResponse = await getAccessToken(PRIVATE_KEY, CONFIG.KEY_ID, [
      "system/Patient.rs",
      "system/Patient.c",
      "system/Patient.u",
      "system/Practitioner.rs",
      "system/DocumentReference.write",
      "system/DocumentReference.crus",
      "system/DocumentReference.rs",
      "system/DocumentReference.u",
      "system/DocumentReference.read",
      "system/Appointment.read",
      "system/Appointment.write",
      "system/Appointment.crus",
      "system/Appointment.u",
      "system/Slot.read",
      "system/Slot.write",
      "system/Slot.u",
      "system/Slot.rus",
      "system/Binary.r",
      "system/Binary.read",
      "patient/DocumentReference.read",
      "patient/Binary.read",
      "system/Binary.r",
      "patient/DocumentReference.read",
      "patient/Binary.read",
      "system/Encounter.read",
      "system/Encounter.crus",
      "system/Observation.crus",
      "system/Observation.read",
      "system/Observation.crs",
      "system/Observation.write",
      "system/MedicationAdministration.read",
      "system/MedicationAdministration.rs",
      "system/MedicationRequest.read",
      "system/MedicationRequest.crus",
      "system/MedicationRequest.write",
      "system/Coverage.cruds",
      "system/Coverage.read",
      "system/Coverage.write",
      "system/Procedure.crs",
      "system/Procedure.read",
      "system/Procedure.write",
      "system/Account.read",
      "system/Account.rs",
      "system/Condition.crus",
      "system/Condition.read",
      "system/Condition.write",
      "system/Immunization.crus",
      "system/Immunization.read",
      "system/Immunization.write",
      "system/CarePlan.read",
      "system/CarePlan.rs",
      "system/Questionnaire.read",
      "system/Questionnaire.rs",
      "system/Organization.read",
      "system/Organization.write",
      "system/MedicationRequest.crus",
      "system/MedicationRequest.read",
      "system/MedicationRequest.write",
      "system/Goal.read",
      "system/Goal.rs",
      "launch/patient",
    ]);

    console.log("✅ Access token obtained");
    console.log("Token expires in:", tokenResponse.expires_in, "seconds");
    console.log("Access Token:", tokenResponse.access_token);

    // STEP 2: Use token to make FHIR requests (if patient ID provided)
    if (patientId) {
      console.log(`\n📊 Fetching patient data for ID: ${patientId}...`);
      const patientData = await fhirRequest(
        tokenResponse.access_token,
        "Patient",
        patientId,
      );

      // console.log("Patient data:", JSON.stringify(patientData, null, 2));

      return {
        token: tokenResponse.access_token,
        expiresIn: tokenResponse.expires_in,
        data: patientData,
      };
    }

    return {
      token: tokenResponse.access_token,
      expiresIn: tokenResponse.expires_in,
      tokenType: tokenResponse.token_type,
      scope: tokenResponse.scope,
    };
  } catch (error) {
    console.error("❌ Authentication failed:", error.message);
    throw error;
  }
}

// ============================================================================
// USAGE EXAMPLES
// ============================================================================

/**
 * Example 1: Generate new key pair (run once)
 */
function example1_GenerateKeys() {
  console.log("=== EXAMPLE 1: Generate Key Pair ===\n");
  const { publicKey, privateKey } = generateKeyPair();

  // Convert public key to JWK for Cerner registration
  const jwk = publicKeyToJWK(publicKey, "my-key-2025-01");
  console.log("\nJWK for Cerner Code Console:");
  console.log(JSON.stringify(jwk, null, 2));
}

/**
 * Example 2: Authenticate and get token only
 */
async function example2_AuthenticateOnly() {
  console.log("=== EXAMPLE 2: Authenticate and Get Token ===\n");

  // First, fetch the well-known configuration
  await getWellKnownConfig();

  const result = await authenticateAndFetch();
  console.log("\n✅ Authentication successful!");
  console.log("Token details:", result);
  return result;
}

/**
 * Example 3: Authenticate and fetch patient data
 */
async function example3_AuthenticateAndFetchPatient() {
  console.log("=== EXAMPLE 3: Authenticate and Fetch Patient Data ===\n");

  // Use a test patient ID from Cerner sandbox
  const testPatientId = "12724066"; // Example Cerner sandbox patient ID
  const result = await authenticateAndFetch(testPatientId);
  return result;
}

/**
 * Example 5: Search for patients
 */
async function example5_SearchPatients() {
  console.log("=== EXAMPLE 5: Search Patients ===\n");

  const tokenResponse = await getAccessToken();
  console.log("✅ Access token obtained");

  // Search for patients - Cerner requires at least one search parameter
  const url = `${CONFIG.FHIR_BASE_URL}/Patient?family=odiggo&_count=5`;

  const https = require("https");
  const parsedUrl = new URL(url);

  return new Promise((resolve, reject) => {
    const options = {
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname + parsedUrl.search,
      method: "GET",
      headers: {
        Authorization: `Bearer ${tokenResponse.access_token}`,
        Accept: "application/fhir+json",
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        if (res.statusCode === 200) {
          const result = JSON.parse(data);
          console.log("✅ Found patients:", result.total || 0);
          console.log(JSON.stringify(result, null, 2));
          resolve(result);
        } else {
          reject(new Error(`Search failed: ${res.statusCode} - ${data}`));
        }
      });
    });

    req.on("error", reject);
    req.end();
  });
}

/**
 * Example 6: Create a new patient
 */
async function example6_CreatePatient() {
  console.log("=== EXAMPLE 6: Create New Patient ===\n");

  console.log("🔐 Getting access token...");
  const tokenResponse = await getAccessToken(PRIVATE_KEY, CONFIG.KEY_ID, [
    "system/Patient.c",
    "system/Patient.rs",
  ]);
  console.log("✅ Access token obtained\n");

  // Sample patient data following FHIR R4 format
  const newPatient = {
    resourceType: "Patient",
    identifier: [
      {
        use: "usual",
        type: {
          coding: [
            {
              system: "http://terminology.hl7.org/CodeSystem/v2-0203",
              code: "MR",
              display: "Medical record number",
            },
          ],
          text: "MRN",
        },
        system: "urn:oid:2.16.840.1.113883.3.787.0.0",
        value: `MRN${Date.now()}`, // Generate unique MRN
      },
    ],
    active: true,
    name: [
      {
        use: "official",
        family: "Doe",
        given: ["John", "Michael"],
        prefix: ["Mr."],
      },
    ],
    telecom: [
      {
        system: "phone",
        value: "555-123-4567",
        use: "home",
      },
      {
        system: "email",
        value: "john.doe@example.com",
        use: "home",
      },
    ],
    gender: "male",
    birthDate: "1985-03-15",
    address: [
      {
        use: "home",
        type: "both",
        line: ["123 Main Street", "Apt 4B"],
        city: "Springfield",
        state: "IL",
        postalCode: "62701",
        country: "USA",
      },
    ],
    maritalStatus: {
      coding: [
        {
          system: "http://terminology.hl7.org/CodeSystem/v3-MaritalStatus",
          code: "M",
          display: "Married",
        },
      ],
      text: "Married",
    },
    communication: [
      {
        language: {
          coding: [
            {
              system: "urn:ietf:bcp:47",
              code: "en",
              display: "English",
            },
          ],
          text: "English",
        },
        preferred: true,
      },
    ],
  };

  console.log("📝 Creating patient with data:");
  console.log(JSON.stringify(newPatient, null, 2));
  console.log("\n");

  try {
    const createdPatient = await createPatient(
      tokenResponse.access_token,
      newPatient,
    );
    console.log("\n📊 Created Patient Resource:");
    // console.log(JSON.stringify(createdPatient, null, 2));
    return createdPatient;
  } catch (error) {
    console.error("❌ Patient creation failed:", error.message);
    throw error;
  }
}

/**
 * Example 4: Test JWT creation only
 */
function example4_TestJWT() {
  console.log("=== EXAMPLE 4: Test JWT Creation ===\n");

  const jwt = createClientAssertion(PRIVATE_KEY, CONFIG.KEY_ID);
  console.log("Generated JWT:");
  console.log(jwt);

  // Decode to verify (for debugging)
  const parts = jwt.split(".");
  const header = JSON.parse(Buffer.from(parts[0], "base64").toString());
  const payload = JSON.parse(Buffer.from(parts[1], "base64").toString());

  console.log("\nDecoded Header:", JSON.stringify(header, null, 2));
  console.log("Decoded Payload:", JSON.stringify(payload, null, 2));
}

// ============================================================================
// EXPORT FOR MODULE USE
// ============================================================================

module.exports = {
  CONFIG,
  generateKeyPair,
  publicKeyToJWK,
  createClientAssertion,
  getAccessToken,
  getWellKnownConfig,
  fhirRequest,
  createPatient,
  authenticateAndFetch,
};

// ============================================================================
// RUN EXAMPLES (Uncomment to test)
// ============================================================================

// Uncomment ONE of these to run:

// Example 1: Generate new RSA key pair (only needed once)
// example1_GenerateKeys();

// Example 2: Test authentication and get access token
// example2_AuthenticateOnly().catch(console.error);

// Example 3: Test authentication and fetch patient data
// example3_AuthenticateAndFetchPatient().catch(console.error);

// Example 5: Search for patients
// example5_SearchPatients().catch(console.error);c

// Console log the full token response
// example2_AuthenticateOnly().catch(console.error);

// Example 3: Fetch patient data
// example3_AuthenticateAndFetchPatient().catch(console.error);

// Create Patient with Custom Resource
async function createPatientWithCustomResource() {
  console.log("=== STEP 1: Get Access Token ===\n");

  console.log("🔐 Creating JWT assertion...");
  const tokenResponse = await getAccessToken(PRIVATE_KEY, CONFIG.KEY_ID, [
    "system/Patient.c",
    "system/Patient.write",
  ]);

  console.log("✅ Access token obtained");
  console.log("Token expires in:", tokenResponse.expires_in, "seconds");
  console.log("Access Token:", tokenResponse.access_token);
  console.log("\n");

  console.log("=== STEP 2: Create New Patient ===\n");

  // Simplified patient resource (removing problematic extensions)
  const newPatient = {
    resourceType: "Patient",
    extension: [
      {
        url: "http://hl7.org/fhir/us/core/StructureDefinition/us-core-birthsex",
        valueCode: "M",
      },
      {
        url: "http://hl7.org/fhir/us/core/StructureDefinition/us-core-race",
        extension: [
          {
            url: "ombCategory",
            valueCoding: {
              system: "urn:oid:2.16.840.1.113883.6.238",
              code: "2028-9",
              display: "Asian",
            },
          },
          {
            url: "detailed",
            valueCoding: {
              system: "urn:oid:2.16.840.1.113883.6.238",
              code: "2039-6",
              display: "Japanese",
            },
          },
        ],
      },
      {
        url: "http://hl7.org/fhir/us/core/StructureDefinition/us-core-ethnicity",
        extension: [
          {
            url: "ombCategory",
            valueCoding: {
              system: "urn:oid:2.16.840.1.113883.6.238",
              code: "2186-5",
              display: "Non Hispanic or Latino",
            },
          },
        ],
      },
      {
        url: "http://hl7.org/fhir/us/core/StructureDefinition/us-core-genderIdentity",
        valueCodeableConcept: {
          coding: [
            {
              system: "http://snomed.info/sct",
              code: "446141000124107",
            },
          ],
        },
      },
      {
        url: "http://hl7.org/fhir/us/core/StructureDefinition/us-core-sex",
        valueCode: "248153007",
      },
    ],
    identifier: [
      {
        assigner: {
          reference: "Organization/675844",
        },
      },
    ],
    name: [
      {
        use: "official",
        family: "Wolf",
        given: ["Person", "Name"],
        period: {
          start: "2010-05-17T14:54:31.000Z",
        },
      },
      {
        use: "usual",
        given: ["Bigby"],
        period: {
          start: "2012-05-22T15:45:50.000Z",
        },
      },
    ],
    telecom: [
      {
        system: "phone",
        value: "8168229121",
        use: "home",
        extension: [
          {
            url: "http://hl7.org/fhir/StructureDefinition/contactpoint-extension",
            valueString: "12345",
          },
        ],
        period: {
          start: "2012-05-17T15:33:18.000Z",
        },
      },
    ],
    gender: "male",
    birthDate: "1990-09-15",
    address: [
      {
        use: "home",
        line: ["121212 Metcalf Drive", "Apartment 403"],
        city: "Kansas City",
        district: "Jackson",
        state: "KS",
        postalCode: "64199",
        country: "United States of America",
        period: {
          start: "2012-05-17T15:33:18.000Z",
        },
      },
    ],
    maritalStatus: {
      coding: [
        {
          system: "http://terminology.hl7.org/CodeSystem/v3-NullFlavor",
          code: "UNK",
          display: "Unknown",
        },
      ],
      text: "Unknown",
    },
    communication: [
      {
        language: {
          coding: [
            {
              system: "urn:ietf:bcp:47",
              code: "en",
              display: "English",
            },
          ],
          text: "English",
        },
        preferred: true,
      },
    ],
    generalPractitioner: [
      {
        reference: "Practitioner/4122622",
      },
    ],
  };

  console.log("📝 Creating patient with data:");
  // console.log(JSON.stringify(newPatient, null, 2));
  console.log("\n🔄 Sending POST request to create patient...\n");

  try {
    const createdPatient = await createPatient(
      tokenResponse.access_token,
      newPatient,
    );
    console.log("\n✨ Patient creation completed!");
    return createdPatient;
  } catch (error) {
    console.error("\n❌ Error during patient creation:", error.message);
    throw error;
  }
}

// First get well-known config, then authenticate and fetch patient
async function runWithWellKnownConfig() {
  console.log("=== Fetching Well-Known SMART Configuration ===\n");
  await getWellKnownConfig();

  console.log("\n=== Authenticating and Fetching Patient Data ===\n");
  // Use a test patient ID from Cerner sandbox
  const testPatientId = "12724066"; // Example Cerner sandbox patient ID
  await authenticateAndFetch(testPatientId);
}

runWithWellKnownConfig().catch(console.error);

// Example 4: Test JWT creation only (for debugging)
// example4_TestJWT();
