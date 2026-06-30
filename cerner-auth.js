const { getAccessToken, CONFIG } = require("./cerner-smart-v2-auth.js");

// Private Key from the auth file
const PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDP7ZEzw9ejswhM
h3A45wl6z5c96vk2yC2gzmpPgQAsofd2HW8yUAPP1L3WQKy3aWOP5qyrSfEmF/IZ
FJkxq0nxftt1OrmRlO86xgkj62PrcYvp33Ee6DydSyrJolcnz45rsl5YyQr4ibvY
MsGPzM9pvjQGONf8WFkt9NolhV6Tf7SwFjghGJmYTBbI75l4dd69NVq8NW4xrK0t
645oVJgL93MwnNPsM/V5Qogk16kwqxSnXRdZ9S8lZ9CRpe64M0rqtQYbtiwVlfsO
GQAn7/gf2bFWACHXQ3ae88KMJS3DUKur9gJCDAobyOd7Tufvo988HzF8MEekRlkO
9aTFWCJdAgMBAAECggEACnQ4S7D6A4n5zdc1Zjb/fAQ552wL8Zwo5x/Zqnui5ZuT
FIYwVAg/2NAqZz5DMMmErvR7E/WYwUCM9IPbm+qvwguNvxwfvlkNmhfg18R69phz
32NTjalBeusPkKmv1hmSYInMQoyBF7PdFOagYrl6aCee9/0dpttOSIg5+470DVhU
J/uYwqnKB3mctuUUUHIcnA1dQMzKp7jSecJdLNI5cm/lHRcIRxOyFhOi9cimpa/H
hsGyP74ml0oDC4ZIErh8SMwtW9DcbiPL9imisEeYmNkf47gDVGRE7qW3mOl01MfL
CqyizLkeVb4cwiSQOef0p/lhUHKHJuWodcluBd6qxQKBgQDucKhc5/b25JdaD+xS
huNlA2HDydx+ncoZU9b8rEe4iAKMEHswxlyOZA4JF21mG7pWoy3bbdoMdYOg1HGd
qumPNbW7VC5Xa4aLRvPqaQ5Q5wpEgIePs0qwvh8LRElcxsg45Xe9wq9h6IisW3Ap
6fy5bb5IiNVV3x/cjDC5EWWr4wKBgQDfPalP0iUT9WKF1Ou4QfOqbUzsUax/qL9d
9xKN6cfcR1REg6U4swM1iDaDcsHxyccU/cvdGiWtBmUhtmtuuwuAGBkm4rTLzqLk
FpQyu1z2W2fNa0WFwXzTou+7+JttrQEK3OTdIyVplw1haFVGGsV7bgkr749/D8A2
yQM+46zMvwKBgQCuT+/Vk8MpNW4sai2jG3eL9k/3mVA3xFTl9TPbHnuEPPJXwQi+
XJV3h0/3d4gDuMud4Md6fjGFIDftUMIKuNLsXiCQZXdHc5U1ptZUjR7pKC6Ka8gu
1q0IzsTVMMPNLolbhu3l7TjYA+4+ys4R5jxatw7/6gDEOU0Kp/ZKpZxFbwKBgA8c
SV2Rx9i1/1k3tEzgifG7PD2yuY5aibl+g87/R/vtCBMrJf/Ufh8dfTMgjWgkVElj
dG0e2/X+PNIvWs4/8uNUvj8XkU1KS1RNAvL8I6q5PSl2XVpUYnKg0MFUbpDZ6Pwn
P4aIXnvrMYiqWztHjJ5yMES9DmV3V3dd285h8sxZAoGBAO5Og55ijz2822HTeaSt
Yoz+K8YVTMJHPF1aCx0DVzAJkxmMfg3Pgaj4cG2A3rP2jrVwhFue9lWpyT0rLOq2
O9ahWx7y+vOTCDDs6plFLBxL/IbjBaf/ubsyvODrrWJbP5fGdO73RNInpVsr0hf4
0fSMd6XhIH5GCS/ompWdbNxI
-----END PRIVATE KEY-----`;

const KEY_ID = "b23a689e-672f-4c5a-9cdd-0f4d9dd0def7";

async function getToken() {
  try {
    console.log("🔐 Generating Access Token...\n");
    console.log("Using Tenant:", CONFIG.TENANT_ID);
    console.log("Using Client:", CONFIG.CLIENT_ID);
    console.log("Using Key ID:", KEY_ID);
    console.log("\n");

    const tokenResponse = await getAccessToken(PRIVATE_KEY, KEY_ID, [
      "system/Patient.rs",
      "system/Patient.crus",
      "system/DocumentReference.crus",
      "system/Practitioner.rs",
    ]);

    console.log("========================================");
    console.log("✅ ACCESS TOKEN RECEIVED");
    console.log("========================================\n");

    console.log("Access Token:");
    console.log(tokenResponse.access_token);
    console.log("\n");

    console.log("Token Type:", tokenResponse.token_type);
    console.log("Expires In:", tokenResponse.expires_in, "seconds");
    console.log("Scope:", tokenResponse.scope);

    console.log("\n========================================");

    return tokenResponse;
  } catch (error) {
    console.error("❌ Error:", error.message);
    throw error;
  }
}

getToken().catch(console.error);

// To run this file, use the command: node cerner-auth.js

// Make sure you have cerner-smart-v2-auth.js in the same directory with the necessary exports.
// Also, ensure you have installed any required dependencies.
