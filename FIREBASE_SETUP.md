# Firebase setup — Triveni Secondary School

The admin dashboard uses Firebase Authentication, Cloud Firestore and Cloud Storage. No private service-account key belongs in this frontend repository.

## 1. Create the Firebase project
1. Open https://console.firebase.google.com/ and create/select the school's project.
2. Register a Web App in Project settings.
3. Copy its web-app configuration values.
4. Enable **Authentication → Sign-in method → Email/Password**.
5. Create a **Cloud Firestore** database.
6. Enable **Storage** and complete its initial setup.

## 2. Configure environment variables
Create a local `.env` file (do not commit it) and add:

```dotenv
VITE_FIREBASE_API_KEY=your-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-web-app-id
```

Add the same variables in the production hosting provider's environment-variable settings, then rebuild/redeploy the website. The Firebase web configuration is intended for client apps; access is protected by Firebase Security Rules, not by hiding the API key.

## 3. Publish security rules
In Firebase Console → Firestore Database → Rules, publish the contents of `firebase/firestore.rules`.
In Firebase Console → Storage → Rules, publish the contents of `firebase/storage.rules`.

The rules allow public visitors to read published website content, while creating, editing and deleting content requires an active administrator record. Messages and administrator records are not publicly readable.

## 4. Create the first administrator
1. In Firebase Console → Authentication → Users, click **Add user** and create the school's admin email/password.
2. Copy the new user's UID.
3. In Firestore, create a collection named `admins`.
4. Create a document whose document ID is exactly that UID.
5. Add fields: `active` (boolean) = `true`, `email` (string) = the admin email, `role` (string) = `admin`.
6. Open `/admin` on the deployed website and sign in.

Do not create an open public sign-up page. Add additional staff accounts in Firebase Authentication and explicitly authorize each UID in the `admins` collection.

## 5. Content collections
The dashboard creates and manages documents in these Firestore collections: `siteSettings`, `slides`, `programs`, `teachers`, `notices`, `galleryAlbums`, `documents`, `media`, `admissions`, `messages`, and `admins`.

Media files are stored under `school-media/{category}/` in Firebase Storage. Their download URL and metadata are saved in the `media` collection.

## Important integration note
This release adds the secure admin workspace and Firebase-backed content/media management foundation. The existing public pages still have some legacy content imported from local source files (for example faculty profiles and the initial homepage content). To make every field editable from the dashboard, each public page/component must be migrated to read its matching Firestore collection and a one-time content migration must be completed. Do not delete the original local data until that migration is verified.
