# Mobile App Setup

The agent was unable to run `flutter create` automatically. Please run the following commands in your terminal:

1.  Make sure you have Flutter installed and in your PATH.
2.  Navigate to the `mobile` directory:
    ```bash
    cd mobile
    ```
3.  Initialize the project:
    ```bash
    flutter create . --org com.schoolapp --project-name school_app
    ```
4.  Add dependencies (run in `mobile/`):
    ```bash
    flutter pub add firebase_core firebase_auth cloud_firestore google_fonts provider flutter_svg
    ```
5.  **Important:** Copy your `google-services.json` (Android) and `GoogleService-Info.plist` (iOS) into the respective `android/app` and `ios/Runner` folders.
