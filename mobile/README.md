# SP Institute of Technology phone app

This folder is the React Native app for SP Institute of Technology. It uses Expo and reads the same live institute API as the website.

The website itself is unchanged. This app does not include the local website chatbot.

## Open the app on a phone

1. Install **Expo Go** from the Play Store or App Store.
2. On a computer, in this folder, run:

```bash
npm install
npx expo start
```

3. Scan the QR code with Expo Go (Android) or the Camera app (iPhone).
4. The phone and computer should be on the same Wi-Fi. If they are not, run `npx expo start --tunnel`.

The app loads live data from `https://api-production-69cead58.up.railway.app`.

## Open the app in a computer browser

The live API only accepts browser requests from the website, so the computer preview uses a small local helper:

```bash
npm install
npm run web
```

Then open the address Expo prints, usually `http://localhost:8081`.

## DEMO student login

The website DEMO student account also works in the app:

- Student ID: `SPIT2026DEMO001`
- Email: `zara.p@example.net`
- Password: `ChangeMeDemo!23`

Sample catalogue, news, events, and student records stay labelled **DEMO**. If an official phone number, address, email, history, accreditation, fee, or placement fact is unpublished, the app says so.

## What the app includes

- Home, programmes, departments, news, events, campus, contact
- About, admissions, and search
- Student login and the student pages from the website, including profile, attendance, and documents
