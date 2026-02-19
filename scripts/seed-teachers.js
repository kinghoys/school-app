/**
 * Seed Sample Teachers into Firebase Auth and Firestore
 * 
 * This script creates sample teacher accounts for testing
 * All teachers have password: 123456
 * 
 * Usage:
 *   node scripts/seed-teachers.js
 */

const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin
const serviceAccountPath = path.join(__dirname, '..', 'service-account.json');
const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();

// Sample teacher data
const TEACHERS = [
    { name: "Rajesh Sharma", email: "rajesh.sharma@school.com", subject: "Mathematics" },
    { name: "Priya Kapoor", email: "priya.kapoor@school.com", subject: "Physics" },
    { name: "Amit Singh", email: "amit.singh@school.com", subject: "Chemistry" },
    { name: "Sneha Patel", email: "sneha.patel@school.com", subject: "English" },
    { name: "Vikram Reddy", email: "vikram.reddy@school.com", subject: "Computer Science" },
    { name: "Anjali Desai", email: "anjali.desai@school.com", subject: "Mathematics" },
    { name: "Karan Malhotra", email: "karan.malhotra@school.com", subject: "Physics" },
    { name: "Meera Gupta", email: "meera.gupta@school.com", subject: "Chemistry" },
];

const DEFAULT_PASSWORD = "123456";

async function getClasses() {
    const snapshot = await db.collection('classes').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

async function getSubjects() {
    const snapshot = await db.collection('subjects').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

async function seedTeachers() {
    try {
        console.log('🌱 Starting teacher seeding...\n');

        // Get classes and subjects
        const classes = await getClasses();
        const subjects = await getSubjects();

        if (classes.length === 0 || subjects.length === 0) {
            console.log('⚠️  Please seed classes and subjects first.');
            console.log('   Run: node scripts/seed-classes.js');
            process.exit(1);
        }

        console.log(`✅ Found ${classes.length} classes and ${subjects.length} subjects\n`);

        // Check existing teachers
        const existingTeachers = await db.collection('users')
            .where('role', '==', 'TEACHER')
            .get();

        if (!existingTeachers.empty) {
            console.log(`⚠️  Found ${existingTeachers.size} existing teachers.`);
            const readline = require('readline').createInterface({
                input: process.stdin,
                output: process.stdout
            });

            const answer = await new Promise(resolve => {
                readline.question('Delete and reseed? (yes/no): ', resolve);
            });
            readline.close();

            if (answer.toLowerCase() !== 'yes') {
                console.log('❌ Cancelled.');
                process.exit(0);
            }

            console.log('🗑️  Deleting existing teachers...');
            // Delete from Firestore
            const batch = db.batch();
            existingTeachers.docs.forEach(doc => {
                batch.delete(doc.ref);
            });
            await batch.commit();

            // Delete from Firebase Auth
            for (const doc of existingTeachers.docs) {
                try {
                    await auth.deleteUser(doc.id);
                } catch (err) {
                    // User might not exist in Auth
                }
            }
            console.log('✅ Deleted.\n');
        }

        // Create teachers
        console.log('👨‍🏫 Creating teachers...\n');
        let teacherCount = 0;

        for (const teacherData of TEACHERS) {
            try {
                // Create in Firebase Auth
                const userRecord = await auth.createUser({
                    email: teacherData.email,
                    password: DEFAULT_PASSWORD,
                    displayName: teacherData.name,
                    emailVerified: true,
                });

                // Find subject ID by name
                const subjectData = subjects.find(s => s.name === teacherData.subject);
                const subjectIds = subjectData ? [subjectData.id] : [];

                // Assign to 2 random classes
                const shuffledClasses = [...classes].sort(() => Math.random() - 0.5);
                const assignedClasses = shuffledClasses.slice(0, 2);
                const classIds = assignedClasses.map(c => c.id);

                // Create Firestore profile
                await db.collection('users').doc(userRecord.uid).set({
                    email: teacherData.email,
                    displayName: teacherData.name,
                    role: 'TEACHER',
                    status: 'APPROVED',
                    classIds: classIds,
                    subjectIds: subjectIds,
                    approved_by: 'system',
                    approved_at: admin.firestore.FieldValue.serverTimestamp(),
                    created_at: admin.firestore.FieldValue.serverTimestamp(),
                    updated_at: admin.firestore.FieldValue.serverTimestamp(),
                });

                console.log(`  ✅ ${teacherData.name}`);
                console.log(`     Email: ${teacherData.email}`);
                console.log(`     Password: ${DEFAULT_PASSWORD}`);
                console.log(`     Subject: ${teacherData.subject}`);
                console.log(`     Classes: ${assignedClasses.map(c => c.name).join(', ')}`);
                console.log('');

                teacherCount++;
            } catch (error) {
                console.error(`  ❌ Failed to create ${teacherData.name}:`, error.message);
            }
        }

        console.log('\n✨ Teacher seeding completed!');
        console.log(`📊 Total teachers created: ${teacherCount}`);
        console.log('\n📋 Login Credentials:');
        console.log('   Email: [teacher email from list above]');
        console.log(`   Password: ${DEFAULT_PASSWORD}`);
        console.log('\n🎯 All teachers are auto-approved and assigned to classes/subjects');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding teachers:', error);
        process.exit(1);
    }
}

seedTeachers();
