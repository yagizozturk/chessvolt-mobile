# ChessVolt for iOS: App Store submission kit

Everything App Store Connect asks for when ChessVolt 1.0 is submitted. Character counts are checked against
Apple's limits. Items marked **TODO** need a decision or a value from the account owner.

- Bundle ID: `com.chessvolt.app`
- Team ID: `5BT78DKP25`
- Version: `1.0.0`. EAS sets the build number (`autoIncrement`, remote version source).
- Devices: iPhone only (`supportsTablet: false`), portrait only.

## 1. Store listing

### App name (30 max)

```
ChessVolt
```

9 characters. If the name is taken in App Store Connect, use `ChessVolt: Chess Game Review` (28).

### Subtitle (30 max)

```
Learn from your chess games
```

27 characters. Alternative: `Analyze games, fix mistakes` (27).

### Promotional text (170 max)

This text can be changed at any time without a new review.

```
Analyze your online chess games right on your iPhone, find the moves you missed, and practice them until they stick. Save the tough ones to Volt Tracker and come back.
```

167 characters.

### Description (4000 max)

```
Learn from your games. Make better moves.

ChessVolt turns your own chess games into practice. Link your Chess.com or Lichess username, pick a game, and ChessVolt finds the moments where the game turned: the blunders, mistakes and missed wins. Then it asks you to find the better move yourself.

ANALYZE YOUR GAMES ON YOUR PHONE
• Your recent Chess.com and Lichess games, ready to review.
• A strong chess engine runs right on your iPhone. No waiting in a queue.
• Every analysis is saved to your account, so you only analyze a game once.

TURN MISTAKES INTO PRACTICE
• Step through the critical moments of each game.
• Find the best move on the board. Close alternatives count too.
• Stuck? Take a hint, or let Volt Coach explain what you missed.
• See your accuracy for every position you solve.

BUILD YOUR VOLT TRACKER
• Save the mistakes you want to master to Volt Tracker.
• Come back on different days and practice them again.
• Each saved mistake has a Volt Score that grows as you solve it across days, so you can see what has stuck and what needs another look.

MADE FOR EVERY LEVEL
Whether you are new to chess or chasing your next rating milestone, ChessVolt helps you learn from the games you have already played.

Your ChessVolt account works on the web too: sign in at chessvolt.com with the same account.

ChessVolt is free to use.

ChessVolt is not affiliated with Chess.com or Lichess. Chess analysis is powered by Stockfish, an open-source chess engine (GPL-3.0).
```

About 1,480 characters. It describes only what 1.0 does: game analysis, mistake practice and Volt Tracker. It does
not promise puzzles, openings or studies.

### Keywords (100 max, comma separated)

```
chess,analysis,engine,blunder,mistakes,training,improve,coach,tactics,practice,review,rating,board
```

98 characters. Other apps' trademarks (Chess.com, Lichess) are left out on purpose: Guideline 2.3.7 does not allow
them in keywords. The description mentions them only to say the app works with them.

### Category

- **Primary: Education.** The app is a training tool for players who already play elsewhere. It is not a game
  you play.
- **Secondary: Games → Board.** Players search for chess here.

If you would rather appear next to other chess apps, swap them: Primary Games → Board, Secondary Education.

### URLs

| Field              | URL                                 | Status                                                         |
| ------------------ | ----------------------------------- | -------------------------------------------------------------- |
| Support URL        | `https://www.chessvolt.com/contact` | Public contact form (200, no sign-in). Also in Profile → About. |
| Privacy Policy URL | `https://www.chessvolt.com/privacy` | Public (200).                                                  |
| Marketing URL      | `https://www.chessvolt.com`         | Optional.                                                      |

The privacy policy is general (it does not mention the mobile app, on-device analysis or Sentry). Apple accepts it
as it is. Section 6 lists a few web updates that would make it match the labels below.

## 2. Age rating

The questionnaire changed in 2025 (new 13+, 16+ and 18+ levels, plus extra questions). Suggested answers:

| Question                                                                                  | Answer   |
| ----------------------------------------------------------------------------------------- | -------- |
| Violence (cartoon, realistic, prolonged, graphic)                                          | None     |
| Sexual content or nudity, graphic sexual content                                           | None     |
| Profanity or crude humor                                                                   | None     |
| Horror or fear themes                                                                      | None     |
| Alcohol, tobacco or drug use or references                                                 | None     |
| Mature or suggestive themes                                                                | None     |
| Medical or treatment information; health or wellness topics                                | None     |
| Simulated gambling; real-money gambling                                                    | None / No |
| Contests                                                                                    | No       |
| Unrestricted web access                                                                    | No ¹     |
| User-generated content shared with others; messaging or chat                               | No ²     |
| Advertising                                                                                 | No       |
| Parental controls; age assurance                                                           | No       |

Expected result: **4+**.

¹ The in-app browser opens only fixed chessvolt.com pages (Terms, Privacy, Contact, source code links) and the
Google sign-in page. It has no address bar.
² Usernames and saved items are visible only to their owner. The app has no social features.

## 3. App Privacy (privacy nutrition labels)

Answer "Yes, we collect data". No data is used for tracking, and nothing is shared with data brokers or used for
ads.

| Data type (Apple category)                      | What it is in ChessVolt                                                                 | Purpose          | Linked to user | Tracking |
| ----------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------- | -------------- | -------- |
| Contact Info → Email Address                    | Account email (email sign-up, Google, Sign in with Apple, including Apple's relay email) | App Functionality | Yes            | No       |
| Contact Info → Name                             | Display name (typed at sign-up, or given by Apple or Google on first sign-in)           | App Functionality | Yes            | No       |
| Identifiers → User ID                           | Supabase account id                                                                     | App Functionality | Yes            | No       |
| User Content → Gameplay Content                 | Imported game PGNs, analyses, mistakes, practice attempts, Volt scores, rating          | App Functionality | Yes            | No       |
| User Content → Other User Content               | Linked Chess.com and Lichess usernames                                                  | App Functionality | Yes            | No       |
| Diagnostics → Crash Data ³                      | Sentry crash reports (stack trace, device model, OS version, user id only)              | App Functionality | Yes            | No       |
| Diagnostics → Other Diagnostic Data ³           | Sentry breadcrumbs and error context                                                    | App Functionality | Yes            | No       |

³ **Only after Sentry is added.** Sentry is not in this build. When it is added, add these two rows here and put
`NSPrivacyCollectedDataTypeCrashData` and `NSPrivacyCollectedDataTypeOtherDiagnosticData` back into
`ios.privacyManifests` in `app.json`.

Not collected: location, contacts, photos, health, financial info, browsing history, search history, purchases,
advertising data, device ID. Not counted as collected:

- Supabase auth sessions and server logs (IP addresses) are not used beyond running the service.
- The Google profile photo URL that Supabase stores on Google sign-in is a link to Google's image, not an uploaded
  photo.
- Games are analyzed on the device. The engine sends nothing anywhere.

The same data types are declared in the app's privacy manifest (`PrivacyInfo.xcprivacy`, from
`ios.privacyManifests` in `app.json`).

## 4. App Review information

### Sign-in information (demo account)

```
Username: TODO (demo account email)
Password: TODO
```

Prepare the demo account before submitting:

1. Sign up on chessvolt.com or in the app with an email and password. Apple cannot use your Google or Apple ID.
2. Finish onboarding with a **Chess.com username that has recent games**, for example `hikaru`. The reviewer then
   sees a full game list.
3. Analyze **one game** in advance so a finished analysis with practice questions is ready the moment the reviewer
   opens it. Save one of its mistakes to Volt Tracker so that tab is not empty.
4. Keep the account a normal player (not admin), so the reviewer can also try account deletion. If they delete it,
   create it again before the next review.

### Notes for the reviewer

```
ChessVolt helps chess players learn from their own online games.

HOW TO TEST
1. Sign in with the demo account above. (Sign in with Apple and Google are also available.)
2. Analysis tab: the account is linked to a public Chess.com username, so its recent games are listed.
3. Open a game marked "Analyzed" to see a finished analysis right away: step through the critical moments, play the best move on the board, use a hint, and read the Volt Coach explanation.
4. Open a game that is not analyzed to start a new analysis. The chess engine (Stockfish) runs on the device, so this takes about 1 to 4 minutes depending on the game's length. Progress is shown as "Move X / Y" and can be cancelled at any time.
5. Tap the star on a mistake to save it to Volt Tracker. The Tracker tab lists saved mistakes with their Volt Score; tap one to practice it again.
6. Profile tab: linked chess accounts, sound preference, About (support, privacy, terms, open-source licenses) and Delete Account.

NOTES
- Game lists come from the public Chess.com and Lichess APIs, using the username the player enters. ChessVolt is not affiliated with either service.
- No purchases, subscriptions or ads.
- Account deletion: Profile > Delete Account permanently deletes the account and all of its data.
```

Contact: TODO (name, phone, email of the person Apple can reach during review).

## 5. Screenshots

### Required sizes

Apple asks for the largest iPhone size. Smaller iPhones reuse those screenshots, scaled down. Check the current
list on the "Screenshot specifications" page in App Store Connect help before uploading.

| Display                  | Portrait size (pixels)                       | Simulator                         |
| ------------------------ | -------------------------------------------- | --------------------------------- |
| 6.9" (required)          | 1320 × 2868 (also 1290 × 2796, 1260 × 2736)  | iPhone 17 Pro Max → 1320 × 2868   |
| 6.5" (only if no 6.9")   | 1284 × 2778 or 1242 × 2688                   | Not needed when 6.9" is provided  |

You need 1 to 10 screenshots, PNG or JPEG, no transparency. iPad screenshots are not needed (iPhone only).

### Commands

```sh
# A Release build gives a clean screen, with no dev menu or warnings.
npx expo run:ios --configuration Release --device "iPhone 17 Pro Max"

# Apple-style status bar: 9:41, full battery and signal.
xcrun simctl status_bar booted override --time 9:41 --batteryState charged --batteryLevel 100 \
  --cellularMode active --cellularBars 4 --wifiBars 3

# One per screen (1320 × 2868 PNG).
mkdir -p screenshots
xcrun simctl io booted screenshot screenshots/01-games.png

# Check the size.
sips -g pixelWidth -g pixelHeight screenshots/*.png

# Undo the status bar override afterwards.
xcrun simctl status_bar booted clear
```

### Screens to capture (6)

1. **Game list (Analysis tab):** Chess.com games with result, time control, date and "Analyzed" marks.
   Caption idea: "Your Chess.com and Lichess games, ready to review".
2. **Analysis in progress:** the board and "Move X / Y" progress with time remaining. Caption: "A chess engine
   on your iPhone".
3. **Solving a mistake:** a critical moment on the board with the mistake stepper (blunder/mistake icons).
   Caption: "Find the move you missed".
4. **Volt Coach:** the coach explanation after a hint or after solving, with the success dialog. Caption: "Volt
   Coach explains every mistake".
5. **Volt Tracker:** saved mistakes with Volt batteries and scores. Caption: "Practice them again across days".
6. **Profile:** linked accounts and rating. Caption: "One account on web and mobile".

Use the demo account or your own account; hide anything private, such as a personal email on the Profile screen.

## 6. License status (Stockfish GPL-3.0)

This section only describes the situation and the options. It is not legal advice; the decision is the owner's.

**Decision (December 2026): option 1.** The mobile app is licensed under GPL-3.0-or-later (`LICENSE`), the
repository is to be made public at https://github.com/yagizozturk/chessvolt-mobile, and the app links to it in
Profile → About → Source code and at the top of the licenses screen. The web repo stays private.

### What the app includes

| Component                                                                                            | License                     | How it is used                                                                                               |
| ---------------------------------------------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Stockfish 19, stockfish.js "lite single" build (Chess.com, LLC, based on Stockfish by T. Romstad et al.) | **GPL-3.0**                 | Unmodified `.js` and `.wasm` files copied from the web repo, shipped in the app and run in a hidden WebView. |
| React, React Native, Expo SDK, Supabase JS, Zustand, Reanimated, Gesture Handler, Skia, SVG, WebView, Screens, Safe Area, AsyncStorage, react-native-chessboard, aes-js, URL polyfill | MIT | Bundled libraries. |
| chess.js                                                                                             | BSD-2-Clause                | Bundled library.                                                                                             |
| lucide-react-native                                                                                   | ISC (some icons MIT)        | Bundled icons.                                                                                               |
| Outfit font                                                                                          | SIL OFL 1.1                 | Bundled font.                                                                                                |
| Sound effects (`assets/audio`, copied from the web)                                                  | **Unknown**                 | The web repo does not record where they came from. Confirm the source and license.                           |

The app shows every notice, the full GPL-3.0 text and links to the Stockfish and stockfish.js source code in
Profile → About → Open-source licenses (`npm run licenses` regenerates the list).

### What GPL-3.0 asks for

Anyone who distributes Stockfish in object form (here, the `.wasm` inside the app) must:

- include the license text and copyright notices (done in the app),
- provide the "Corresponding Source" of the GPL-covered work to every recipient (section 6 of the license), and
- not add further restrictions on the recipients' GPL rights.

Two questions decide how far this reaches. Both are for a lawyer:

- **Scope.** Is the whole app a "work based on" Stockfish, or is the engine a separate program that the app only
  talks to (the UCI text protocol inside a WebView)? The GPL treats separate programs that communicate at arm's
  length as an "aggregate", where only the GPL part needs its source offered. Where that line falls here is a legal
  question.
- **App Store terms.** The Free Software Foundation has said the App Store's usage rules add restrictions that
  conflict with the GPL. Many apps still ship Stockfish on the App Store with their source published, for example
  the open-source SmallFish app. Whether a Stockfish copyright holder would object is up to them.

The web already distributes the same `stockfish.js` and `.wasm` files to browsers, so the same questions apply to
chessvolt.com.

### Options

1. **Make the mobile repo public under GPL-3.0.** This is the most complete way to meet the source obligation,
   whatever the scope turns out to be. Secrets are not in the repo (`.env` is ignored), but review the git history
   before publishing. The web repo stays private: the app only talks to it over HTTP.
2. **Keep the app private and publish only the engine part.** Publish the exact Stockfish files used (they are
   unmodified upstream files, so linking the matching stockfish.js and Stockfish releases may be enough) and keep the
   source links in the app. This relies on the "separate program" reading, so get legal advice first.
3. **Remove the engine from the app.** Analyze on a server instead (running GPL software on a server is not
   distribution), or use an engine under a permissive license. This changes the architecture (`CLAUDE.md`: "Sunucu
   oyun analizi yapmaz") and engines of similar strength under permissive licenses are rare.
4. **Ask for a different license.** Stockfish has hundreds of contributors, so a commercial license is not
   realistic.

Before 1.0 ships, at least: keep the in-app notices, pin the exact upstream source (stockfish.js release for
Stockfish 19 lite, and the matching Stockfish commit) in this document, and confirm the sound effects' license.
