# Quick Build Commands

For experienced developers who just want the commands:

## Initial Setup (Once)

\`\`\`bash
cd mobile-app
npm install
npm install -g eas-cli
eas login
eas build:configure
\`\`\`

## Build AAB

\`\`\`bash
eas build --platform android --profile production
\`\`\`

## Build APK (for testing)

\`\`\`bash
eas build --platform android --profile preview
\`\`\`

## Check Build Status

\`\`\`bash
eas build:list
\`\`\`

## Download Latest Build

The download link will be provided in terminal after build completes, or check:
- https://expo.dev

## App details and verification

- Package name (app.json): `com.hamboimindcare.app`
- Version (app.json): 1.0.0
- Current entry point: `App.js`, a web launcher for https://www.hamboimindcare.com.
- Other screens are prototypes and are not wired into navigation in this package.
- Mood tracking and journaling require sign-in on the web. The native prototype must not store or submit those entries without account authentication.
- Confirm current Expo SDK and build-service compatibility before running any publishing commands. Test the actual launcher and links on a device; source edits alone do not update an installed APK.
