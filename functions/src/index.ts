import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

// Check if app is already initialized to avoid "already exists" error
if (!admin.apps.length) {
    admin.initializeApp();
}
const db = admin.firestore();

// ----------------------------------------------------------------------
// 1. Student Registration Trigger
// ----------------------------------------------------------------------
export const initializeStudent = functions.auth.user().onCreate(async (user) => {
    const email = user.email;
    const uid = user.uid;

    console.log(`New user created: ${email} (${uid})`);

    // Assign custom claims if not already present
    // Note: In a real app, we might gate this to only allow specific domains or check a whitelist
    await admin.auth().setCustomUserClaims(uid, { role: 'STUDENT' });

    // Create User Document
    await db.collection('users').doc(uid).set({
        email: email,
        role: 'STUDENT', // Default role
        is_active: true,
        created_at: admin.firestore.FieldValue.serverTimestamp()
    });

    // Create Student Profile
    await db.collection('students').doc(uid).set({
        uid: uid,
        email: email,
        grade: 'PENDING',
        parent_ids: []
    });
});

// ----------------------------------------------------------------------
// 2. HTTP Function: Verify Parent OTP
// ----------------------------------------------------------------------
export const verifyParentOtp = functions.https.onCall(async (data, context) => {
    const { inviteId, otp } = data;

    if (!inviteId || !otp) {
        throw new functions.https.HttpsError('invalid-argument', 'Missing inviteId or OTP');
    }

    const inviteRef = db.collection('invites').doc(inviteId);
    const inviteDoc = await inviteRef.get();

    if (!inviteDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'Invite not found');
    }

    const inviteData = inviteDoc.data();
    if (inviteData?.status !== 'PENDING') {
        throw new functions.https.HttpsError('failed-precondition', 'Invite is not pending');
    }

    // In production, compare hashed OTP. Here doing direct compare for MVP as per user flow description context
    if (String(inviteData.otp) !== String(otp)) {
        // Increment attempts logic would go here
        throw new functions.https.HttpsError('permission-denied', 'Invalid OTP');
    }

    // OTP Correct!
    return { success: true, message: "OTP Verified", token: "TEMP_ACCESS_TOKEN_FOR_SIGNUP" };
});

// ----------------------------------------------------------------------
// 3. Trigger: Link Parent on Account Creation
// ----------------------------------------------------------------------
// Logic: When a user receives the "PARENT" role (assigned via a separate secure function or admin tool),
// we check if there are pending invites for this email.
export const linkParentOnCreate = functions.firestore.document('users/{userId}').onCreate(async (snapshot, context) => {
    const newUser = snapshot.data();
    if (newUser.role !== 'PARENT') return;

    const email = newUser.email;
    const userId = context.params.userId;

    // Find invites for this email
    const invitesSnapshot = await db.collection('invites')
        .where('email', '==', email)
        .where('status', '==', 'PENDING')
        .get();

    const batch = db.batch();

    invitesSnapshot.docs.forEach(doc => {
        const invite = doc.data();
        const studentId = invite.student_id;

        // 1. Add Parent ID to Student
        const studentRef = db.collection('students').doc(studentId);
        batch.update(studentRef, {
            parent_ids: admin.firestore.FieldValue.arrayUnion(userId)
        });

        // 2. Add Student ID to Parent
        const parentRef = db.collection('parents').alias('p_' + userId).doc(userId);
        // Note: 'parents' collection might need to be created if not exists
        batch.set(parentRef, {
            children_ids: admin.firestore.FieldValue.arrayUnion(studentId)
        }, { merge: true });

        // 3. Mark Invite Accepted
        batch.update(doc.ref, { status: 'ACCEPTED', accepted_at: admin.firestore.FieldValue.serverTimestamp() });
    });

    await batch.commit();
    console.log(`Linked parent ${userId} to ${invitesSnapshot.size} students.`);
});
