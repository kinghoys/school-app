/**
 * Seed Sample Marks and Attendance Data
 * 
 * This script creates realistic marks and attendance records for testing.
 * Run AFTER seed-students.js and seed-teachers.js.
 * 
 * Usage: node scripts/seed-marks-attendance.js
 */

const admin = require("firebase-admin");
const path = require("path");

// Initialize Firebase Admin
const serviceAccount = require(path.join(__dirname, "../service-account.json"));
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});
const db = admin.firestore();

// Sample exam names
const EXAMS = ["Unit Test 1", "Unit Test 2", "Mid Term", "Assignment 1", "Assignment 2"];

// Grade calculation
function calculateGrade(percentage) {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B+";
    if (percentage >= 60) return "B";
    if (percentage >= 50) return "C";
    if (percentage >= 40) return "D";
    return "F";
}

// Random number between min and max
function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function seedMarksAndAttendance() {
    console.log("🌱 Starting marks & attendance seeding...\n");

    // Fetch all students
    const studentsSnap = await db.collection("users").where("role", "==", "STUDENT").get();
    const students = studentsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    console.log(`📚 Found ${students.length} students`);

    // Fetch all teachers
    const teachersSnap = await db.collection("users").where("role", "==", "TEACHER").get();
    const teachers = teachersSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    console.log(`👨‍🏫 Found ${teachers.length} teachers`);

    // Fetch all classes
    const classesSnap = await db.collection("classes").get();
    const classes = classesSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    console.log(`🏫 Found ${classes.length} classes`);

    // Fetch all subjects
    const subjectsSnap = await db.collection("subjects").get();
    const subjects = subjectsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    console.log(`📖 Found ${subjects.length} subjects\n`);

    if (students.length === 0 || teachers.length === 0 || classes.length === 0) {
        console.error("❌ Missing required data. Run seed-classes.js, seed-students.js, seed-teachers.js first.");
        process.exit(1);
    }

    let marksCount = 0;
    let attendanceCount = 0;

    // For each class, create marks and attendance records
    for (const cls of classes) {
        const classStudents = students.filter(s => s.classId === cls.id);
        if (classStudents.length === 0) continue;

        // Find a teacher for this class
        const classTeacher = teachers.find(t => t.classIds?.includes(cls.id)) || teachers[0];
        const classSubjects = subjects.filter(s => s.classIds?.includes(cls.id));

        console.log(`📝 Seeding data for ${cls.name} (${classStudents.length} students, ${classSubjects.length} subjects)...`);

        for (const subject of classSubjects) {
            // Create 3 marks records per subject
            for (let examIdx = 0; examIdx < 3; examIdx++) {
                const examName = EXAMS[examIdx];
                const maxMarks = 100;

                const records = classStudents.map(student => {
                    const marksObtained = rand(40, 98);
                    const percentage = Math.round((marksObtained / maxMarks) * 100);
                    return {
                        studentId: student.id,
                        studentName: student.displayName || student.email,
                        rollNumber: student.rollNumber || "—",
                        marksObtained,
                        percentage,
                        grade: calculateGrade(percentage),
                    };
                });

                const avgMarks = Math.round(records.reduce((sum, r) => sum + r.marksObtained, 0) / records.length);

                await db.collection("marks").add({
                    examName,
                    subjectId: subject.id,
                    subjectName: subject.name,
                    classId: cls.id,
                    className: cls.name,
                    teacherId: classTeacher.id,
                    teacherName: classTeacher.displayName || classTeacher.email,
                    maxMarks,
                    records,
                    averageMarks: avgMarks,
                    createdAt: admin.firestore.Timestamp.fromDate(
                        new Date(Date.now() - rand(0, 30) * 24 * 60 * 60 * 1000)
                    ),
                });
                marksCount++;
            }

            // Create 5 attendance records per subject
            for (let attIdx = 0; attIdx < 5; attIdx++) {
                const date = new Date(Date.now() - rand(0, 60) * 24 * 60 * 60 * 1000);
                const dateStr = date.toLocaleDateString("en-IN");

                const records = classStudents.map(student => ({
                    studentId: student.id,
                    studentName: student.displayName || student.email,
                    rollNumber: student.rollNumber || "—",
                    status: Math.random() > 0.2 ? "PRESENT" : "ABSENT", // 80% attendance
                }));

                const presentCount = records.filter(r => r.status === "PRESENT").length;
                const percentage = Math.round((presentCount / records.length) * 100);

                await db.collection("attendance").add({
                    subjectId: subject.id,
                    subjectName: subject.name,
                    classId: cls.id,
                    className: cls.name,
                    teacherId: classTeacher.id,
                    teacherName: classTeacher.displayName || classTeacher.email,
                    date: dateStr,
                    records,
                    presentCount,
                    absentCount: records.length - presentCount,
                    percentage,
                    createdAt: admin.firestore.Timestamp.fromDate(date),
                });
                attendanceCount++;
            }
        }
    }

    console.log(`\n✅ Seeding complete!`);
    console.log(`   📝 ${marksCount} marks records created`);
    console.log(`   ✅ ${attendanceCount} attendance records created`);
    console.log(`\n🎉 Analytics and Student Grades pages will now show real data!`);
    process.exit(0);
}

seedMarksAndAttendance().catch(err => {
    console.error("❌ Error:", err);
    process.exit(1);
});
