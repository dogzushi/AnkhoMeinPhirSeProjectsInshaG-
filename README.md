# Next projects

A bookshelf of the projects Ali wants to start next. Everyone can look. Only Ali can change it.

Plain HTML, CSS and JavaScript. Firebase keeps the books and checks the login. Nothing to install or build.

## What each file does

| File | What it does |
|---|---|
| `index.html` | The page itself |
| `css/style.css` | All colours, sizes and animations |
| `js/firebase-config.js` | **You fill this in.** Says which Firebase project to use |
| `firestore.rules` | **You fill this in.** Who can read and change the books |
| `js/app.js` | Buttons, the open book, the messages, the login box |
| `js/shelf.js` | Sliding, blurring, lifting and lowering books |
| `js/marks.js` | Book colours, dust and cracks |
| `js/scene.js` | Morning and night, the flower, the bird, dust in the air |
| `js/store.js` | Talks to Firebase |
| `js/clock.js` | Morning or night, and the once-a-day greeting |
| `js/example-books.js` | Shown only until Firebase is connected |

## Set up Firebase

Do this at https://console.firebase.google.com. Menu names can change a little over time.

1. **Make a project.** Create a new Firebase project, for example `next-projects`. Google Analytics is not needed.
2. **Add a web app.** On the project overview, click the **Web** icon, give it any name, and click **Register app**. Leave Firebase Hosting off. Copy the six values it shows into `js/firebase-config.js`.
3. **Turn on the login.** Go to **Security > Authentication > Sign-in method**, turn on **Email/password**, and save. Leave the email link option off.
4. **Make your account.** In **Authentication > Users**, click **Add user**. Use your email and a strong password that you use nowhere else. Then copy the **User UID** from the table.
5. **Paste the UID in two places:** `aliUid` in `js/firebase-config.js`, and `PASTE_YOUR_UID_HERE` in `firestore.rules`.
6. **Make the database.** Go to **Databases & Storage > Firestore** and click **Create database**. Pick a location near you and **Production mode**. If it asks for an edition, pick **Standard**. If it asks for a database ID, keep `(default)`.
7. **Publish the rules.** In Firestore, open the **Rules** tab, delete what is there, paste all of `firestore.rules`, and click **Publish**.

## Try it on your laptop

Double-clicking `index.html` does not work. In VS Code, install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server**.

## Put it on GitHub Pages

1. Push this folder to a **public** repository, with `index.html` at the top level.
2. In the repository: **Settings > Pages > Source: Deploy from a branch > main > / (root) > Save**.
3. Wait a minute or two. The address is `https://YOUR-NAME.github.io/REPOSITORY-NAME/`.

## Is it safe that the Firebase values are public?

Yes. They only say which project to use. The rules decide who can change books, and they only accept your UID. Never put your password in any file.
