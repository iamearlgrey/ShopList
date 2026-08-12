# Kitchen List

A shared, no-login grocery + meal-plan app. Works offline (opens
instantly even in a dead-zone grocery store, queues changes and syncs
once you're back in signal), installs to your phone's home screen like
a real app, and your master item list never needs retyping — you just
tap what you need each week.

## How it works, in short

- **One shared list**, no accounts — you and your wife both open the
  same URL, add it to your home screen, and you're both looking at
  (and editing) the same data.
- **Plan tab**: a rolling 7-day meal strip (real dates, type in temp
  and dinner notes freely, swap anytime — no paper wasted) plus your
  full item list as tap-to-toggle chips, grouped by category exactly
  like your paper template.
- **Shop tab**: only shows what you picked this week, big tap targets,
  satisfied "stamp" mark when you check something off. A **Share as
  image** button lets you send a snapshot to anyone without them
  needing the app at all.
- **Start New Week** clears this week's picks and meal notes —
  your item list itself is never touched.
- Works with **zero signal** once you've opened it at least once with
  a connection (do that at home before heading out).

## One-time setup: Firebase

This app needs *somewhere* to store the shared list. Firebase's free
tier is built for exactly this (small apps, generous free usage, no
credit card required for this tier).

1. Go to **console.firebase.google.com**, sign in with any Google
   account, click **Add project**. Name it anything (e.g.
   "kitchen-list"). You can skip Google Analytics if asked.
2. In your new project, click the **</>** (web) icon to register a
   web app. Name it anything, skip "Firebase Hosting" (we're using
   GitHub Pages instead).
3. It'll show you a `firebaseConfig` object with values like
   `apiKey`, `authDomain`, `projectId`, etc. Copy all of it.
4. Open `config.js` in this project and paste your real values in,
   replacing the placeholders.
5. In the Firebase console, go to **Build → Firestore Database →
   Create database**. Choose any region close to you, start in
   **production mode**.
6. Click the **Rules** tab and replace the contents with:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /lists/household {
         allow read, write: if true;
       }
     }
   }
   ```
   Click **Publish**. This restricts access to exactly one document
   (your shared list) — nothing else in your Firebase project is
   reachable. It's fine that this specific document has no login:
   real security here comes from nobody else knowing your Firebase
   project's address, the same trust model as the calendar links from
   the dashboard project.

That's it for Firebase — no billing setup needed at this scale.

## Hosting it (GitHub Pages)

1. Create a new GitHub repo (public is fine — nothing secret lives in
   this code; your Firebase config values aren't meant to be hidden,
   only the security rules matter, and those live on Firebase's
   servers, not in this repo).
2. `git init`, `git add .`, `git commit -m "initial commit"`, then
   push it up the same way you did for the dashboard project.
3. On the repo's GitHub page: **Settings → Pages**. Under "Build and
   deployment," set Source to **Deploy from a branch**, branch
   **main**, folder **/ (root)**. Save.
4. After a minute or two, GitHub shows you the live URL (something
   like `https://yourname.github.io/kitchen-list/`). That's the link
   to send your wife and to add to your own home screen.

## Adding it to your phone

Open that URL in Safari, tap the Share icon, tap **Add to Home
Screen**. It'll behave like a real installed app from then on —
own icon, no browser address bar, opens instantly offline.

## Files

```
config.js            # <-- edit this: your Firebase project keys
default-items.js       # starting item list (only used the very first time ever)
index.html               # app shell
style.css                  # all visual styling — safe to tweak freely
app.js                       # rendering + interaction logic
data.js                        # Firestore sync + offline persistence, isolated from UI code
dates.js                         # rolling 7-day date helpers
manifest.json                      # PWA metadata (name, icon, colors)
sw.js                                # service worker — caches the app shell for offline use
fonts/, icons/                         # bundled assets
```
# ShopList
