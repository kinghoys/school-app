# Manual Testing Checklist

> **Purpose:** Systematically verify all dashboards and features with real data  
> **Test Environment:** http://localhost:3000  
> **Data:** 5 classes, 5 subjects, 40 students, 8 teachers

---

## 🔐 Test Accounts

### Super Admin
- Email: `admin@school.com`
- Password: `admin123`

### Teachers (Password: `123456` for all)
1. `rajesh.sharma@school.com` — Mathematics (10-B, 10-A)
2. `priya.kapoor@school.com` — Physics (10-B, 10-A)
3. `amit.singh@school.com` — Chemistry (10-B, 10-A)
4. `sneha.patel@school.com` — English (10-A, 12-A)
5. `vikram.reddy@school.com` — Computer Science (11-B, 11-A)
6. `anjali.desai@school.com` — Mathematics
7. `karan.malhotra@school.com` — Physics
8. `meera.gupta@school.com` — Chemistry

### Students (Password not set — created via seed script)
- `aarav.sharma@student.school.com`
- `priya.patel@student.school.com`
- (38 more students...)

---

## ✅ Super Admin Dashboard Tests

### 1. Login & Navigation
- [ ] Navigate to http://localhost:3000
- [ ] Login with admin@school.com / admin123
- [ ] Dashboard loads without errors
- [ ] Sidebar shows all admin menu items
- [ ] No console errors

### 2. Settings Page (`/dashboard/settings`)
- [ ] Page loads successfully
- [ ] Institution name field works
- [ ] Academic year saves correctly
- [ ] No permission errors in console

### 3. Classes Page (`/dashboard/classes`)
- [ ] **EXPECTED:** See 5 classes (10-A, 10-B, 11-A, 11-B, 12-A)
- [ ] Create new class works
- [ ] Edit class dialog opens
- [ ] Delete class shows confirmation
- [ ] No "Missing permissions" errors

### 4. Subjects Page (`/dashboard/subjects`)
- [ ] **EXPECTED:** See 5 subjects (Math, Physics, Chemistry, English, CS)
- [ ] Create new subject works
- [ ] Class assignment checkboxes appear
- [ ] Edit subject works
- [ ] Delete subject works
- [ ] No permission errors

### 5. Teachers Page (`/dashboard/teachers`)
- [ ] **EXPECTED:** See 8 teachers listed
- [ ] Click "Assign" on any teacher
- [ ] **CRITICAL:** Modal/form shows:
  - ✅ 5 classes with checkboxes
  - ✅ 5 subjects with checkboxes
- [ ] Can select/unselect classes
- [ ] Can select/unselect subjects
- [ ] Save assignment works
- [ ] No "No classes found" or "No subjects found" errors

**IF CLASSES/SUBJECTS DON'T SHOW:**
- Check browser console for errors
- Check Firestore rules are deployed
- Verify data exists in Firestore console

### 6. Students Page (`/dashboard/students`)
- [ ] **EXPECTED:** See 40 students
- [ ] Filter by class works (10-A, 10-B, etc.)
- [ ] Each class shows ~8 students
- [ ] CSV upload button present
- [ ] Download template works
- [ ] No permission errors

### 7. Templates Page (`/dashboard/templates`)
- [ ] Page loads
- [ ] Create template works
- [ ] Add column works
- [ ] Formula field appears for FORMULA type
- [ ] Save template works
- [ ] Template list shows created templates

### 8. Approvals Page (`/dashboard/approvals`)
- [ ] Page loads
- [ ] Shows any pending users (if any)
- [ ] Approve button works
- [ ] Reject button works

---

## 👨‍🏫 Teacher Dashboard Tests

### 1. Login & Navigation
- [ ] Logout from admin
- [ ] Login as `rajesh.sharma@school.com` / `123456`
- [ ] Dashboard loads
- [ ] Sidebar shows teacher menu items
- [ ] No console errors

### 2. Attendance Page (`/dashboard/attendance`)
- [ ] **EXPECTED:** Class dropdown shows "10-B", "10-A" (Rajesh's assigned classes)
- [ ] **EXPECTED:** Subject dropdown shows "Mathematics"
- [ ] Select class "10-A"
- [ ] **CRITICAL:** Students load automatically (~8 students from 10-A)
- [ ] Click a student card to toggle present/absent
- [ ] "Mark All Present" button works
- [ ] Statistics update (present count, percentage)
- [ ] Save attendance works
- [ ] Success message appears

**IF STUDENTS DON'T LOAD:**
- Check browser console
- Verify Firestore rules deployed
- Check teacher has classIds assigned in Firestore

### 3. Marks Page (`/dashboard/marks`)
- [ ] Enter exam name (e.g., "Unit Test 1")
- [ ] **EXPECTED:** Class dropdown shows "10-B", "10-A"
- [ ] **EXPECTED:** Subject dropdown shows "Mathematics"
- [ ] Select class "10-A"
- [ ] **CRITICAL:** Students load automatically (~8 students)
- [ ] Enter marks for a student
- [ ] Grade auto-calculates (A+, A, B+, etc.)
- [ ] Percentage shows with progress bar
- [ ] Average updates at top
- [ ] Save marks works
- [ ] Success message appears

### 4. Sessions Page (`/dashboard/sessions`)
- [ ] Click "Create Lab Session"
- [ ] Select template from dropdown
- [ ] **CRITICAL:** Students auto-load after template selection
- [ ] Enter session name and date
- [ ] Marks entry grid appears
- [ ] Enter marks in grid
- [ ] Formula columns auto-calculate
- [ ] Save as draft works
- [ ] Save as complete works
- [ ] Session shows in list below
- [ ] Resume draft session works
- [ ] Export CSV works

---

## 🎓 Student Dashboard Tests

### 1. Login & Navigation
- [ ] Logout from teacher
- [ ] Login as student (if password set)
- [ ] Dashboard loads
- [ ] XP and level display
- [ ] Streak shows

### 2. Dashboard Widgets
- [ ] **Attendance:** Shows real percentage (not 94%)
- [ ] **GPA:** Shows calculated from marks (not hardcoded 8.7)
- [ ] **Recent Marks:** Shows actual exam results
- [ ] **Subjects:** Shows enrolled subjects
- [ ] **Attendance Summary:** Shows present/absent breakdown

**IF DATA IS HARDCODED:**
- Check if `StudentDashboard.js` was updated
- Verify marks and attendance exist in Firestore

---

## 🐛 Common Issues to Check

### Permission Errors
```
Error: Missing or insufficient permissions
```
**Fix:** Deploy Firestore rules manually via Firebase Console

### Classes/Subjects Not Loading
```
No classes found. Please create classes first.
```
**Fix:**
1. Check Firestore Console → classes collection (should have 5 docs)
2. Check Firestore rules deployed
3. Check browser console for 403 errors

### Students Not Loading
**Symptoms:** Empty student list or "No students found"  
**Fix:**
1. Check Firestore Console → users collection → filter by role=STUDENT
2. Should see 40 students with classId field
3. Verify teacher's classIds array in their user profile

### Mock/Static Data Still Showing
**Symptoms:** Always seeing same data regardless of selection  
**Fix:** Verify latest code deployed, hard refresh browser (Ctrl+Shift+R)

---

## 📊 Expected Results Summary

| Feature | Expected Count | Status |
|---------|---------------|--------|
| Classes | 5 | ⬜ |
| Subjects | 5 | ⬜ |
| Students | 40 (8 per class) | ⬜ |
| Teachers | 8 | ⬜ |
| Teacher Assignment | Classes & subjects load | ⬜ |
| Attendance | Students load by class | ⬜ |
| Marks | Students load by class | ⬜ |
| Sessions | Students auto-load | ⬜ |
| Student Dashboard | Real data displays | ⬜ |

---

## 📝 Reporting Issues

When reporting issues, include:
1. **What you did:** Steps to reproduce
2. **What you expected:** Expected behavior
3. **What happened:** Actual behavior
4. **Console errors:** Copy from browser console (F12)
5. **Screenshots:** If applicable

---

**Testing Time Estimate:** 30-45 minutes for complete testing
