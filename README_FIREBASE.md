# Firebase Setup - NextGen School App

## 1. Firebase Console Setup
1.  Go to [Firebase Console](https://console.firebase.google.com/).
2.  Create a new project.
3.  Enable **Authentication** (Email/Password).
4.  Enable **Firestore Database** (Start in Test Mode).
5.  Enable **Storage**.

## 2. Connect Mobile App
1.  Add an Android App in Firebase Console (Package: `com.schoolapp.school_app`).
2.  Download `google-services.json`.
3.  Place it in: `mobile/android/app/google-services.json`.

## 3. Connect Functions
1.  Navigate to `functions/`.
2.  Run `npm install`.
3.  Run `npm run build`.
4.  Run `firebase deploy --only functions` (Requires Firebase CLI).

## 4. Run Mobile App
1.  `cd mobile`
2.  `flutter pub get`
3.  `flutter run`
