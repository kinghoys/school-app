// Seed Super Admin Script
// Run: node scripts/seed-super-admin.js
//
// This creates a SUPER_ADMIN user in Firebase Auth + Firestore.
// The SUPER_ADMIN is the Principal/Owner who can approve Admin (HOD) accounts.

const admin = require("firebase-admin");
const path = require("path");

// Path to your service account key
const serviceAccount = require(path.join(__dirname, "..", "functions", "service-account.json"));

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

async function seedSuperAdmin() {
    const EMAIL = "superadmin@markpro.app";
    const PASSWORD = "MarkPro@2026";
    const DISPLAY_NAME = "Principal (Super Admin)";

    try {
        // 1. Create Firebase Auth user
        let userRecord;
        try {
            userRecord = await admin.auth().getUserByEmail(EMAIL);
            console.log("⚠️  User already exists:", userRecord.uid);
        } catch (e) {
            userRecord = await admin.auth().createUser({
                email: EMAIL,
                password: PASSWORD,
                displayName: DISPLAY_NAME,
            });
            console.log("✅ Created Auth user:", userRecord.uid);
        }

        // 2. Set Custom Claims
        await admin.auth().setCustomUserClaims(userRecord.uid, {
            role: "SUPER_ADMIN",
        });
        console.log("✅ Set custom claims: SUPER_ADMIN");

        // 3. Create Firestore user profile
        await db.collection("users").doc(userRecord.uid).set({
            email: EMAIL,
            displayName: DISPLAY_NAME,
            role: "SUPER_ADMIN",
            status: "APPROVED",
            is_active: true,
            created_at: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true });
        console.log("✅ Created Firestore profile");

        console.log("\n========================================");
        console.log("🎉 SUPER ADMIN CREATED SUCCESSFULLY");
        console.log("========================================");
        console.log(`   Email:    ${EMAIL}`);
        console.log(`   Password: ${PASSWORD}`);
        console.log(`   Role:     SUPER_ADMIN`);
        console.log(`   UID:      ${userRecord.uid}`);
        console.log("========================================");
        console.log("\n⚠️  CHANGE THE PASSWORD after first login!");

        process.exit(0);
    } catch (error) {
        console.error("❌ Error:", error.message);
        process.exit(1);
    }
}

seedSuperAdmin();
