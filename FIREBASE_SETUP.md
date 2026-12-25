# Firebase setup — Triveni Secondary School

The website is configured with the supplied Firebase Web App configuration for project `school-6c401`. Firebase Authentication, Cloud Firestore and Cloud Storage are initialized in `src/firebase.js`.

## 1. Connected Firebase project

The supplied public Web App settings are set as the default in `src/firebase.js`. No `.env` file is required for this project. Optional `VITE_FIREBASE_*` environment variables can override the defaults for a separate environment. These are public client configuration values, not private service-account credentials. Security must be enforced with Firebase Security Rules.

## 2. Enable Firebase services

In [Firebase Console](https://console.firebase.google.com/project/school-6c401/overview), select project `school-6c401` and:

1. Open **Authentication → Sign-in method** and enable **Email/Password**.
2. Create a **Cloud Firestore** database.
3. Open **Storage** and complete its initial setup.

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

## 5. Deploy with Firebase CLI

Install the Firebase CLI, sign in, and select the connected project:

```bash
npm install -g firebase-tools
firebase login
firebase use --add
npm install
npm run build
firebase deploy --only hosting,firestore:rules,storage
```

The repository includes `firebase.json` with a single-page-app rewrite so React Router routes such as `/admin` work on Firebase Hosting. The supplied Firebase project is the built-in default, so environment variables are not required.

## 6. Import the current website content

After Firebase is configured and the first administrator is authorized, open `/admin`, sign in, and choose **Import current website content** on the dashboard. This copies the existing slides, faculties, teachers, notices, gallery albums, navigation and school profile into empty Firestore collections. Existing non-empty collections are left untouched.

The connected public sections (homepage slides and featured programs, notice board and notice details, gallery albums, faculty directory, academic program pages, school profile, navigation, page banners, admissions form URL and documents) read published records from Firestore in real time. Some fixed layout copy and decorative section text remains in the React page components; those are not yet individual CMS fields.

## 7. Content collections

The dashboard creates and manages documents in these Firestore collections: `siteSettings`, `slides`, `programs`, `teachers`, `notices`, `galleryAlbums`, `documents`, `media`, `admissions`, `messages`, and `admins`.

Media files are stored under `school-media/{category}/` in Firebase Storage. Their download URL and metadata are saved in the `media` collection.

## Important notes

- Public website collections read documents whose `status` is `published`. Use the dashboard status selector to publish, draft or archive content.
- Gallery albums need a `photos` array. Use Advanced JSON in the album editor to provide photo objects such as `{ "src": "FIREBASE_DOWNLOAD_URL", "alt": "School event", "title": "Annual event" }`.
- Detailed faculty pages support fields such as `slug`, `objectives`, `subjects`, `practicalAreas` and `careers`; use Advanced JSON for those structured arrays.
- The first administrator and additional administrator accounts must be created in Firebase Authentication and explicitly authorized in the `admins` collection. The browser dashboard intentionally has no public self-registration.
- Keep service-account credentials and private server keys out of the frontend repository.
