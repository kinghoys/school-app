# Database Seed Scripts

Scripts to populate your Firestore database with sample data for testing and development.

## Prerequisites

1. **Service Account Key**: Place your `service-account.json` in the root directory
2. **Firebase Admin SDK**: Already installed in package.json

## Available Scripts

### 1. Seed Super Admin
Creates a super admin user for initial access.

```bash
node scripts/seed-super-admin.js
```

**Creates:**
- Email: `admin@school.com`
- Password: `admin123`
- Role: `SUPER_ADMIN`

### 2. Seed Students
Populates the database with 40 sample students distributed across your classes.

```bash
node scripts/seed-students.js
```

**Features:**
- 40 realistic student names
- Auto-distributed across all classes and sections
- Sequential roll numbers (001, 002, 003...)
- Random XP and streak for testing
- All students auto-approved

**Sample Students:**
- Aarav Sharma, Priya Patel, Rohit Kumar, etc.
- Emails: `student.name@student.school.com`

## Recommended Setup Order

1. **Create Super Admin** (if not already done)
   ```bash
   node scripts/seed-super-admin.js
   ```

2. **Login as Super Admin** and create:
   - Classes (e.g., 10-A, 10-B, 11-A)
   - Subjects (e.g., Mathematics, Physics)
   - Templates (for marks entry)

3. **Seed Students**
   ```bash
   node scripts/seed-students.js
   ```

4. **Assign Teachers** (via UI):
   - Create teacher accounts
   - Assign them to classes/subjects

5. **Start Using!**
   - Mark attendance
   - Enter marks
   - Create lab sessions

## Notes

- **Re-seeding**: The student seeder will ask for confirmation before deleting existing students
- **Class Requirement**: You MUST create classes via the UI before seeding students
- **Distribution**: Students are automatically distributed evenly across all classes and sections

## Manual Data Creation (via UI)

Some data must be created through the web interface:
- ✅ Classes (Super Admin → `/dashboard/classes`)
- ✅ Subjects (Super Admin → `/dashboard/subjects`)
- ✅ Teachers (Register → Approve → Assign)
- ✅ Templates (Super Admin → `/dashboard/templates`)

## Troubleshooting

### "No classes found"
Create classes first via Super Admin dashboard before seeding students.

### "Service account not found"
Download your Firebase service account key and place it in the root directory as `service-account.json`.

### "Permission denied"
Make sure your service account has Firestore write permissions.
