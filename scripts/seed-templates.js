/**
 * Seed script: creates default templates for all 5 session types
 * Run from: school_app/
 *   node scripts/seed-templates.js
 */

const admin = require("firebase-admin");
const path = require("path");

const serviceAccount = require(path.join(__dirname, "../service-account.json"));
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

const templates = [
    // ── LAB Templates ──────────────────────────────────────────────────────────
    {
        name: "Lab Internal 1 (10 Experiments)",
        type: "LAB",
        columns: [
            { name: "Exp 1", type: "NUMBER", maxValue: 10, required: true },
            { name: "Exp 2", type: "NUMBER", maxValue: 10, required: true },
            { name: "Exp 3", type: "NUMBER", maxValue: 10, required: true },
            { name: "Exp 4", type: "NUMBER", maxValue: 10, required: true },
            { name: "Exp 5", type: "NUMBER", maxValue: 10, required: true },
            { name: "Exp 6", type: "NUMBER", maxValue: 10, required: true },
            { name: "Exp 7", type: "NUMBER", maxValue: 10, required: true },
            { name: "Exp 8", type: "NUMBER", maxValue: 10, required: true },
            { name: "Exp 9", type: "NUMBER", maxValue: 10, required: true },
            { name: "Exp 10", type: "NUMBER", maxValue: 10, required: true },
            { name: "Total", type: "FORMULA", formula: "SUM", required: false },
        ],
        assignedSubjects: [],
        assignedClasses: [],
    },
    {
        name: "Lab Internal (5 Experiments x 20)",
        type: "LAB",
        columns: [
            { name: "Exp 1", type: "NUMBER", maxValue: 20, required: true },
            { name: "Exp 2", type: "NUMBER", maxValue: 20, required: true },
            { name: "Exp 3", type: "NUMBER", maxValue: 20, required: true },
            { name: "Exp 4", type: "NUMBER", maxValue: 20, required: true },
            { name: "Exp 5", type: "NUMBER", maxValue: 20, required: true },
            { name: "Total", type: "FORMULA", formula: "SUM", required: false },
        ],
        assignedSubjects: [],
        assignedClasses: [],
    },

    // ── MID Exam Templates ─────────────────────────────────────────────────────
    {
        name: "Mid Exam (4 Questions x 25)",
        type: "MID",
        columns: [
            { name: "Q1", type: "NUMBER", maxValue: 25, required: true },
            { name: "Q2", type: "NUMBER", maxValue: 25, required: true },
            { name: "Q3", type: "NUMBER", maxValue: 25, required: true },
            { name: "Q4", type: "NUMBER", maxValue: 25, required: true },
            { name: "Total", type: "FORMULA", formula: "SUM", required: false },
        ],
        assignedSubjects: [],
        assignedClasses: [],
    },
    {
        name: "Mid Exam (5 Questions x 20)",
        type: "MID",
        columns: [
            { name: "Q1", type: "NUMBER", maxValue: 20, required: true },
            { name: "Q2", type: "NUMBER", maxValue: 20, required: true },
            { name: "Q3", type: "NUMBER", maxValue: 20, required: true },
            { name: "Q4", type: "NUMBER", maxValue: 20, required: true },
            { name: "Q5", type: "NUMBER", maxValue: 20, required: true },
            { name: "Total", type: "FORMULA", formula: "SUM", required: false },
        ],
        assignedSubjects: [],
        assignedClasses: [],
    },

    // ── Assignment Templates ───────────────────────────────────────────────────
    {
        name: "Assignment (Content + Presentation + References)",
        type: "ASSIGNMENT",
        columns: [
            { name: "Content", type: "NUMBER", maxValue: 20, required: true },
            { name: "Presentation", type: "NUMBER", maxValue: 10, required: true },
            { name: "References", type: "NUMBER", maxValue: 10, required: true },
            { name: "Remarks", type: "TEXT", required: false },
            { name: "Total", type: "FORMULA", formula: "SUM", required: false },
        ],
        assignedSubjects: [],
        assignedClasses: [],
    },
    {
        name: "Assignment (Simple 50 Marks)",
        type: "ASSIGNMENT",
        columns: [
            { name: "Marks", type: "NUMBER", maxValue: 50, required: true },
            { name: "Remarks", type: "TEXT", required: false },
        ],
        assignedSubjects: [],
        assignedClasses: [],
    },

    // ── Seminar Templates ──────────────────────────────────────────────────────
    {
        name: "Seminar Evaluation",
        type: "SEMINAR",
        columns: [
            { name: "Content", type: "NUMBER", maxValue: 10, required: true },
            { name: "Delivery", type: "NUMBER", maxValue: 10, required: true },
            { name: "Q&A", type: "NUMBER", maxValue: 10, required: true },
            { name: "Slides", type: "NUMBER", maxValue: 10, required: true },
            { name: "Feedback", type: "TEXT", required: false },
            { name: "Total", type: "FORMULA", formula: "SUM", required: false },
        ],
        assignedSubjects: [],
        assignedClasses: [],
    },

    // ── Objective / MCQ Templates ──────────────────────────────────────────────
    {
        name: "Objective Test (20 MCQ x 1)",
        type: "OBJECTIVE",
        columns: [
            { name: "Score", type: "NUMBER", maxValue: 20, required: true },
            { name: "Remarks", type: "TEXT", required: false },
        ],
        assignedSubjects: [],
        assignedClasses: [],
    },
    {
        name: "Objective Test (50 Marks)",
        type: "OBJECTIVE",
        columns: [
            { name: "Score", type: "NUMBER", maxValue: 50, required: true },
            { name: "Remarks", type: "TEXT", required: false },
        ],
        assignedSubjects: [],
        assignedClasses: [],
    },
];

async function seedTemplates() {
    console.log("🌱 Seeding templates...\n");

    // Check existing
    const existing = await db.collection("templates").get();
    if (!existing.empty) {
        console.log(`⚠️  Found ${existing.size} existing templates. Skipping to avoid duplicates.`);
        console.log("   Delete existing templates first if you want to re-seed.\n");
        process.exit(0);
    }

    let count = 0;
    for (const template of templates) {
        await db.collection("templates").add({
            ...template,
            createdAt: new Date(),
            updatedAt: new Date(),
            createdBy: "seed-script",
        });
        console.log(`  ✅ Created: [${template.type}] ${template.name}`);
        count++;
    }

    console.log(`\n🎉 Done! Created ${count} templates.`);
    console.log("   Go to Templates page to view and assign them to subjects/classes.");
    process.exit(0);
}

seedTemplates().catch(err => {
    console.error("❌ Error:", err.message);
    process.exit(1);
});
