# Firebase Cloud Sync Setup Guide (`vcswill.com`)

`auth-sync.js` enables zero-PII, cross-device student saves (**Nickname + 3-Emoji PIN**) using Firebase Cloud Firestore. If Firebase is not configured yet—or if a school Chromebook is offline—the site automatically and silently falls back to `localStorage` with a subtle **Saved Locally** badge.

---

## Step 1: Create a Free Firebase Project & Firestore Database
1. Go to the [Firebase Console](https://console.firebase.google.com/) and click **Add project**.
2. Name it (for example, `vcswill-cloud-save`), disable Google Analytics (recommended for K-12 zero-PII privacy), and click **Create project**.
3. In the left sidebar, open **Build → Firestore Database** and click **Create database**.
4. Choose a nearby region (for example, `us-east1` for Vermont), choose **Start in production mode**, and click **Create**.
   - The free **Spark** plan covers 50,000 reads and 20,000 writes per day—more than enough for classroom use with no credit card required.

---

## Step 2: Copy `firebaseConfig` into `auth-sync.js`
1. In the Firebase Console, click the **gear icon → Project settings**.
2. Under **Your apps**, click the **`</>` (Web)** icon to register a Web App (nickname it `vcswill-web`, no Firebase Hosting needed).
3. Copy the `firebaseConfig` object shown on screen.
4. Open `auth-sync.js` and replace the placeholder values inside `FIREBASE_CONFIG` at the top of the file:

```js
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSy...",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.firebasestorage.app",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef123456"
};
```

---

## Step 3: Set Your Teacher PIN-Reset Passcode Hash
To reset a forgotten student 3-Emoji PIN without emails, open `https://vcswill.com/#teacher-admin` (or press **`Ctrl+Shift+T`**).

The default placeholder passcode is `vcs-teacher-2026`. Before going live with students, generate a SHA-256 hash of your own private teacher passcode in your browser DevTools Console (or terminal) and paste it into `TEACHER_PASS_HASH` at the top of `auth-sync.js`:

```bash
node -e 'console.log(require("crypto").createHash("sha256").update("YOUR-NEW-PASSCODE").digest("hex"))'
```

---

## Step 4: Paste Safe Firestore Security Rules
In Firebase Console → **Firestore Database → Rules**, replace the default rules with the rules below and click **Publish**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Student progress profiles stored by lowercase nickname (zero PII)
    match /users/{nickname} {
      // Allow fetching a single known nickname doc, NEVER bulk listing all students!
      allow get: if nickname.matches('^[a-z0-9_]{3,16}$');
      allow list: if false;

      // Allow creating or updating a single profile with basic schema validation
      allow create, update: if nickname.matches('^[a-z0-9_]{3,16}$')
        && request.resource.data.keys().hasAll(['displayName', 'pinHash', 'progress'])
        && request.resource.data.displayName is string
        && request.resource.data.displayName.size() >= 3
        && request.resource.data.displayName.size() <= 16
        && request.resource.data.pinHash is string
        && request.resource.data.pinHash.size() == 64
        && request.resource.data.progress is map;

      // Prevent students from deleting profiles
      allow delete: if false;
    }

    // Deny access to all other collections
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### Why These Rules Are Safe for K-12 Classrooms
- **`allow list: if false;`** prevents anyone from querying or scraping a list of student nicknames.
- **Zero PII:** Documents only store a nickname, a 64-character salted SHA-256 PIN hash, and game/skill progress JSON—never real names, emails, or passwords.
- **`allow delete: if false;`** prevents accidental or malicious deletion of student saves.

---

## Step 5: Teacher Analytics Roster Access (`#teacher-admin` / `Ctrl+Shift+T`)
Even with `allow list: if false;` active for students, the **📊 Class Analytics** tab inside `#teacher-admin` works immediately in two privacy-safe ways:
1. **Individual Student Deep-Dive (`allow get`):** Enter any student nickname (or paste a comma-separated list of class nicknames once) to fetch their live Firestore stats via `getDoc` without ever exposing collection listing to students.
2. **Optional Full Cloud Roster Listing (Teacher-Authenticated Only):** If you want 1-click **"Load Full Cloud Roster"** directly from Firestore while keeping `allow list: if false;` for all regular students, enable **Firebase Authentication → Google Sign-In** for your teacher account and update line 57 of your Firestore Rules to:

```javascript
// Regular students can NEVER list users; only the signed-in teacher email can!
allow list: if request.auth != null
  && request.auth.token.email == 'your.teacher.email@school.org';
```

