/**
 * Seed Sample Students into Firestore
 * 
 * This script creates sample students across multiple classes for testing
 * 
 * Usage:
 *   node scripts/seed-students.js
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

// Sample student data - realistic names
const STUDENT_NAMES = [
    { name: "Aarav Sharma", email: "aarav.sharma@student.school.com" },
    { name: "Priya Patel", email: "priya.patel@student.school.com" },
    { name: "Rohit Kumar", email: "rohit.kumar@student.school.com" },
    { name: "Ananya Gupta", email: "ananya.gupta@student.school.com" },
    { name: "Vikram Singh", email: "vikram.singh@student.school.com" },
    { name: "Meera Reddy", email: "meera.reddy@student.school.com" },
    { name: "Arjun Nair", email: "arjun.nair@student.school.com" },
    { name: "Sneha Das", email: "sneha.das@student.school.com" },
    { name: "Kabir Khan", email: "kabir.khan@student.school.com" },
    { name: "Diya Iyer", email: "diya.iyer@student.school.com" },
    { name: "Ravi Verma", email: "ravi.verma@student.school.com" },
    { name: "Ishita Joshi", email: "ishita.joshi@student.school.com" },
    { name: "Nikhil Yadav", email: "nikhil.yadav@student.school.com" },
    { name: "Pooja Mishra", email: "pooja.mishra@student.school.com" },
    { name: "Siddharth Rao", email: "siddharth.rao@student.school.com" },
    { name: "Kavya Desai", email: "kavya.desai@student.school.com" },
    { name: "Aditya Mehta", email: "aditya.mehta@student.school.com" },
    { name: "Tanvi Shah", email: "tanvi.shah@student.school.com" },
    { name: "Karan Malhotra", email: "karan.malhotra@student.school.com" },
    { name: "Nisha Chopra", email: "nisha.chopra@student.school.com" },
    { name: "Rahul Kapoor", email: "rahul.kapoor@student.school.com" },
    { name: "Shruti Agarwal", email: "shruti.agarwal@student.school.com" },
    { name: "Varun Bhatia", email: "varun.bhatia@student.school.com" },
    { name: "Ritika Saxena", email: "ritika.saxena@student.school.com" },
    { name: "Ayush Bansal", email: "ayush.bansal@student.school.com" },
    { name: "Simran Kaur", email: "simran.kaur@student.school.com" },
    { name: "Harsh Pandey", email: "harsh.pandey@student.school.com" },
    { name: "Anjali Thakur", email: "anjali.thakur@student.school.com" },
    { name: "Pranav Jain", email: "pranav.jain@student.school.com" },
    { name: "Divya Rane", email: "divya.rane@student.school.com" },
    { name: "Aryan Kulkarni", email: "aryan.kulkarni@student.school.com" },
    { name: "Sakshi Sinha", email: "sakshi.sinha@student.school.com" },
    { name: "Kunal Bhatt", email: "kunal.bhatt@student.school.com" },
    { name: "Megha Pillai", email: "megha.pillai@student.school.com" },
    { name: "Yash Trivedi", email: "yash.trivedi@student.school.com" },
    { name: "Neha Ghosh", email: "neha.ghosh@student.school.com" },
    { name: "Rohan Dutta", email: "rohan.dutta@student.school.com" },
    { name: "Pallavi Menon", email: "pallavi.menon@student.school.com" },
    { name: "Gaurav Soni", email: "gaurav.soni@student.school.com" },
    { name: "Isha Tiwari", email: "isha.tiwari@student.school.com" },
];

async function getClasses() {
    console.log('📚 Fetching classes...');
    const snapshot = await db.collection('classes').get();

    if (snapshot.empty) {
        console.log('⚠️  No classes found. Please create classes first.');
        return [];
    }

    const classes = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));

    console.log(`✅ Found ${classes.length} classes`);
    return classes;
}

async function seedStudents() {
    try {
        console.log('🌱 Starting student seeding...\n');

        // Get existing classes
        const classes = await getClasses();

        if (classes.length === 0) {
            console.log('❌ No classes available. Please run seed-classes first.');
            process.exit(1);
        }

        // Check if students already exist
        const existingStudents = await db.collection('users')
            .where('role', '==', 'STUDENT')
            .get();

        if (!existingStudents.empty) {
            console.log(`⚠️  Found ${existingStudents.size} existing students.`);
            const readline = require('readline').createInterface({
                input: process.stdin,
                output: process.stdout
            });

            const answer = await new Promise(resolve => {
                readline.question('Do you want to delete them and reseed? (yes/no): ', resolve);
            });
            readline.close();

            if (answer.toLowerCase() === 'yes') {
                console.log('🗑️  Deleting existing students...');
                const batch = db.batch();
                existingStudents.docs.forEach(doc => {
                    batch.delete(doc.ref);
                });
                await batch.commit();
                console.log('✅ Existing students deleted.\n');
            } else {
                console.log('❌ Seeding cancelled.');
                process.exit(0);
            }
        }

        // Distribute students across classes
        console.log('👥 Creating students...\n');

        let studentCount = 0;
        let rollNumber = 1;

        // Add students to each class
        for (const classData of classes) {
            const sections = classData.sections || ['A'];
            const studentsPerSection = Math.ceil(STUDENT_NAMES.length / (classes.length * sections.length));

            for (const section of sections) {
                console.log(`  Adding students to ${classData.name} - Section ${section}...`);

                const batch = db.batch();
                const startIdx = studentCount;
                const endIdx = Math.min(startIdx + studentsPerSection, STUDENT_NAMES.length);

                for (let i = startIdx; i < endIdx; i++) {
                    if (i >= STUDENT_NAMES.length) break;

                    const student = STUDENT_NAMES[i];
                    const studentRef = db.collection('users').doc();

                    batch.set(studentRef, {
                        email: student.email,
                        displayName: student.name,
                        role: 'STUDENT',
                        status: 'APPROVED',
                        classId: classData.id,
                        className: classData.name,
                        section: section,
                        rollNumber: rollNumber.toString().padStart(3, '0'),
                        xp: Math.floor(Math.random() * 500), // Random XP for testing
                        streak: Math.floor(Math.random() * 30), // Random streak for testing
                        approved_by: 'system',
                        approved_at: admin.firestore.FieldValue.serverTimestamp(),
                        created_at: admin.firestore.FieldValue.serverTimestamp(),
                        updated_at: admin.firestore.FieldValue.serverTimestamp(),
                    });

                    studentCount++;
                    rollNumber++;
                }

                await batch.commit();
                console.log(`    ✅ Added ${endIdx - startIdx} students`);
            }
        }

        console.log('\n✨ Student seeding completed!');
        console.log(`📊 Total students created: ${studentCount}`);
        console.log(`\n📋 Distribution:`);

        // Show distribution
        for (const classData of classes) {
            const count = await db.collection('users')
                .where('role', '==', 'STUDENT')
                .where('classId', '==', classData.id)
                .get();
            console.log(`   ${classData.name}: ${count.size} students`);
        }

        console.log('\n🎉 All done! You can now use the app with real student data.');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding students:', error);
        process.exit(1);
    }
}

seedStudents();
