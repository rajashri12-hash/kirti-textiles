# Kirti Textiles

Website and admin panel for Kirti Textiles: towels and hospital bedsheets for wholesale and institutional buyers.

- **Customer site:** home, Towels, Hospital Bedsheets, All Products (search and filters for category, size, weight, GSM, material, colour and availability), product detail pages with an Additional Information table, WhatsApp enquiry, and a custom-requirement form with file upload.
- **Admin panel (`/admin`):** add, edit, delete and activate/deactivate products, upload and reorder images, manage stock status, view and manage enquiries, and change the WhatsApp number.

Built with Next.js 16, TypeScript, Tailwind CSS 4 and Firebase (Firestore, Storage, Authentication).

## One-time Firebase setup

Do these in the [Firebase Console](https://console.firebase.google.com/project/kirti-textiles) for project `kirti-textiles`.

1. **Authentication:** Build → Authentication → Sign-in method → enable **Email/Password**.
2. **Firestore:** Build → Firestore Database → Create database (production mode, region `asia-south1` (Mumbai)).
3. **Storage:** Build → Storage → Get started. New Storage buckets need the Blaze (pay-as-you-go) plan. A small site like this normally stays within the free allowance.
4. **Security rules:** deploy the rules in this repo:

   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules,storage
   ```

   You can also paste `firestore.rules` and `storage.rules` into the Rules tab of Firestore and Storage.

## Creating an admin

An admin is any signed-in user whose UID has a document in the `admins` collection. The rules stop anyone from making themselves an admin through the website.

1. Authentication → Users → **Add user** (email + password). Copy the user's **UID**.
2. Firestore → Start collection `admins` → Document ID = that UID. Add any field, for example `email` (string) = the user's email.
3. Sign in at `/admin/login`.

To remove an admin, delete their document from `admins` (and optionally the user from Authentication).

## Configuration

Defaults live in `src/lib/firebase.ts` and `src/lib/settings.ts`. Any of them can be overridden in `.env.local`:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_*` | Firebase web config (`API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `STORAGE_BUCKET`, `MESSAGING_SENDER_ID`, `APP_ID`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Fallback WhatsApp number, digits with country code (e.g. `919890333708`) |
| `NEXT_PUBLIC_USE_FIREBASE_EMULATORS` | `true` to use the local Firebase emulators |

The WhatsApp number can also be changed at any time from **Admin → Settings**. The value set there wins over the fallback.

The Firebase web config is public by design. Access is controlled by `firestore.rules` and `storage.rules`. Never commit service-account keys.

## Development

```bash
npm install
npm run dev          # http://localhost:3000, uses the live Firebase project
npm run build        # production build
npm run lint
```

### Local emulators

To develop without touching live data (needs Java):

```bash
npx firebase-tools emulators:start --project kirti-textiles
# in another terminal
NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true npm run dev
```

The emulator UI at http://localhost:4000 lets you create users and the `admins` document.

## Deploying

Deploy to any Next.js host, for example [Vercel](https://vercel.com/new): import the repo and deploy. No environment variables are required. In Firebase → Authentication → Settings → Authorized domains, add your site's domain so the admin login works there.
