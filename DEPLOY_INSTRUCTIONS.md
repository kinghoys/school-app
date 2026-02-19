# Firebase Deployment Instructions

## ⚠️ CLI Deployment Failed - Use Manual Deployment

The Firebase CLI is showing permission errors. Use the Firebase Console instead for 100% reliability.

---

## 📋 Step 1: Deploy Firestore Rules

**URL:** https://console.firebase.google.com/project/startup-5abad/firestore/rules

**Steps:**
1. Click the link above
2. Copy ALL the content from `firestore.rules` file (119 lines)
3. Paste into the Firebase Console editor (replace existing rules)
4. Click **Publish** button
5. Wait for confirmation message

**Expected:** Rules should publish in ~5 seconds

---

## 📋 Step 2: Deploy Firestore Indexes

**URL:** https://console.firebase.google.com/project/startup-5abad/firestore/indexes

**Steps:**
1. Click the link above
2. Click **Add Index** (or use Single-field tab)
3. Add these 3 composite indexes:

### Index 1: Sessions by Teacher + Date
- Collection: `sessions`
- Fields:
  - `createdBy` (Ascending)
  - `createdAt` (Descending)
- Query scope: Collection

### Index 2: Marks by Date
- Collection: `marks`
- Fields:
  - `createdAt` (Descending)
- Query scope: Collection

### Index 3: Users by Role + Class
- Collection: `users`
- Fields:
  - `role` (Ascending)
  - `classId` (Ascending)
- Query scope: Collection

**Expected:** Indexes will build in 1-5 minutes

---

## ✅ Step 3: Verify Deployment

After deploying rules:
1. Refresh your web app
2. Login as Super Admin: `admin@school.com` / `admin123`
3. Go to `/dashboard/teachers`
4. Click "Assign" on any teacher
5. **You should see classes and subjects** (no more errors!)

---

## 🐛 If You Still See Errors:

1. Hard refresh: `Ctrl + Shift + R`
2. Clear browser cache
3. Check Firebase Console → Rules tab → Make sure rules are published
4. Check browser console for specific error messages

---

## 📊 What This Fixes:

✅ Teachers can read classes/subjects  
✅ Teachers can read students from their classes  
✅ Teachers can create attendance/marks/sessions  
✅ Super Admin can manage everything  
✅ Students can view their own data  

---

**Estimated Time:** 5-10 minutes total
