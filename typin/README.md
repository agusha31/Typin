# Typin

Typin is a local typing practice app. Take timed typing tests, work through 50 lessons, and track your speed and accuracy in your browser.

## Features

- 15, 30, and 60 second typing tests
- 50 guided lessons with progress tracking
- Personal best, average speed, accuracy, and recent score history
- Optional local profiles, with scores kept separate by profile
- Export scores as a JSON file
- No external account, cloud service, build step, or app dependencies required

## Requirements

- Windows
- [Node.js](https://nodejs.org/) installed and available as `node.exe`
- A modern web browser

## Run on Windows

1. Download and extract the project.
2. Double-click `Start Typin.cmd`.
3. The app opens at <http://127.0.0.1:8000>.

Keep the command window open while using the app. Close it to stop the local server.

## Run from a terminal

From the extracted project folder, run:

```powershell
node start.js --open
```

To start the server without automatically opening a browser:

```powershell
node start.js
```

Then visit <http://127.0.0.1:8000>.

## Data and privacy

The Node.js server binds to `127.0.0.1`, so it serves the app on the same computer. Accounts, settings, and scores are stored in the browser's local storage. They are specific to that browser profile and are not synchronized to other devices. Use **Export scores** in the account dialog to save score history as JSON.

The local profile is a convenience for separating progress in one browser. It is not an online account or a secure way to protect sensitive information.

## Project layout

```text
.
├── Start Typin.cmd
├── start.js
└── dist/
    ├── index.html
    ├── styles.css
    ├── app.js
    ├── account.js
    ├── lessons.js
    ├── store.js
    └── typing.js
```

`start.js` serves the static files from `dist/` using Node.js built-in modules. There is no separate backend or cloud sync service in this local-only version.