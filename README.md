# Cyber Shield Mobile

Expo React Native employee app with Firebase Auth, task list, work reports, and background location tracking.

## Why a development build
Background location does not run correctly in Expo Go. Build a development client:

```bash
npm install
npx expo install expo-location expo-task-manager @react-native-async-storage/async-storage
npx expo prebuild
npx expo run:android
```

For iOS: `npx expo run:ios` on macOS with Xcode.

## Firebase
Create `.env` in the project root:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

The app uses the same Firebase Auth and Firestore database as the web admin panel.

## Location interval
- Every 60 seconds
- Or whenever the employee moves 25 metres
- Uses a visible Android foreground-service notification
- Writes the latest coordinates to `users/{uid}.location`

The employee must grant "Allow all the time" location permission. Without it, Android/iOS will suspend updates when the app is backgrounded.

## Store requirements
Google Play and Apple require a clear in-app disclosure and consent before background location. The app shows the tracking state and provides a Stop button. You must also complete the location permission declarations in Play Console and App Store Connect.
