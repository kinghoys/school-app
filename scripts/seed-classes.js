/**
 * Seed Sample Classes and Subjects into Firestore
 * 
 * This script creates basic classes and subjects for testing
 * 
 * Usage:
 *   node scripts/seed-classes.js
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

// Sample classes
const CLASSES = [
    { name: "10-A", grade: "10", sections: ["A"] },
    { name: "10-B", grade: "10", sections: ["B"] },
    { name: "11-A", grade: "11", sections: ["A"] },
    { name: "11-B", grade: "11", sections: ["B"] },
    { name: "12-A", grade: "12", sections: ["A"] },
];

// Sample subjects
const SUBJECTS = [
    { name: "Mathematics", code: "MATH", description: "Mathematics and Numerical Analysis" },
    { name: "Physics", code: "PHY", description: "Physics and Applied Sciences" },
    { name: "Chemistry", code: "CHEM", description: "Chemistry and Lab Work" },
    { name: "English", code: "ENG", description: "English Language and Literature" },
    { name: "Computer Science", code: "CS", description: "Programming and Computer Applications" },
];

async function seedClasses() {
    try {
        console.log('🌱 Starting class and subject seeding...\n');

        // Check existing classes
        const existingClasses = await db.collection('classes').get();
        if (!existingClasses.empty) {
            console.log(`⚠️  Found ${existingClasses.size} existing classes.`);
            const readline = require('readline').createInterface({
                input: process.stdin,
                output: process.stdout
            });

            const answer = await new Promise(resolve => {
                readline.question('Delete and reseed? (yes/no): ', resolve);
            });
            readline.close();

            if (answer.toLowerCase() === 'yes') {
                console.log('🗑️  Deleting existing classes...');
                const batch = db.batch();
                existingClasses.docs.forEach(doc => batch.delete(doc.ref));
                await batch.commit();
                console.log('✅ Deleted.\n');
            } else {
                console.log('❌ Cancelled.');
                process.exit(0);
            }
        }

        // Create classes
        console.log('📚 Creating classes...');
        const classBatch = db.batch();
        const classIds = [];

        for (const classData of CLASSES) {
            const ref = db.collection('classes').doc();
            classBatch.set(ref, {
                ...classData,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });
            classIds.push(ref.id);
            console.log(`  ✅ ${classData.name}`);
        }
        await classBatch.commit();

        // Check existing subjects
        const existingSubjects = await db.collection('subjects').get();
        if (!existingSubjects.empty) {
            console.log(`\n⚠️  Found ${existingSubjects.size} existing subjects.`);
            const readline = require('readline').createInterface({
                input: process.stdin,
                output: process.stdout
            });

            const answer = await new Promise(resolve => {
                readline.question('Delete and reseed? (yes/no): ', resolve);
            });
            readline.close();

            if (answer.toLowerCase() === 'yes') {
                console.log('🗑️  Deleting existing subjects...');
                const batch = db.batch();
                existingSubjects.docs.forEach(doc => batch.delete(doc.ref));
                await batch.commit();
                console.log('✅ Deleted.\n');
            } else {
                console.log('⚠️  Keeping existing subjects.\n');
            }
        }

        if (!existingSubjects.empty && existingSubjects.size > 0) {
            // Skip subject creation if user chose to keep them
        } else {
            // Create subjects and assign to all classes
            console.log('📖 Creating subjects...');
            const subjectBatch = db.batch();

            for (const subjectData of SUBJECTS) {
                const ref = db.collection('subjects').doc();
                subjectBatch.set(ref, {
                    ...subjectData,
                    classIds: classIds, // Assign to all classes
                    createdAt: admin.firestore.FieldValue.serverTimestamp(),
                    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                });
                console.log(`  ✅ ${subjectData.name} (${subjectData.code})`);
            }
            await subjectBatch.commit();
        }

        console.log('\n✨ Seeding completed!');
        console.log(`📊 Created ${CLASSES.length} classes and ${SUBJECTS.length} subjects`);
        console.log('\n🎯 Next steps:');
        console.log('   1. Run: node scripts/seed-students.js');
        console.log('   2. Or upload students via CSV in the UI');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding:', error);
        process.exit(1);
    }
}

seedClasses();
