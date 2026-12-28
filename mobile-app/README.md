# Hamboi MindCare mobile source

## Current app
This Expo project's actual entry point is `App.js` (via `expo/AppEntry.js`). It is a lightweight launcher that opens the current website: https://www.hamboimindcare.com. It also links to the web wellness tools, urgent help, and privacy information, with Nigeria/Lagos emergency dialler links.

The separate files in `screens/` are prototypes, not currently connected to native navigation. They must not be described as features of the installed app until wired and tested on a device:
- Chat: guest AI chat using the .com API, with provider disclosure and access to resources.
- Mood and journal: open the authenticated web wellness tools; no native collection of sensitive entries without sign-in.
- Resources and crisis: Nigeria-specific published contacts and local emergency guidance.
- Reading library: links to verified publisher/organisation resources, not full copies of books.
- Sharing: public .com URL only; no arbitrary referral codes or purported tracking.

## Run locally
Install the project's dependencies inside `mobile-app` and use its existing `npm start`, `npm run android`, or `npm run ios` scripts. The project currently specifies Expo SDK 48. Before attempting a new distribution build, check current Expo support, update dependencies in a separate review if needed, and verify the app on Android and iOS. Source changes do not update an existing APK.

The canonical website URL and public links are defined in `lib/mobile-links.js`. Do not use old deployment or domain URLs, embed service credentials, or send unauthenticated wellness data.

No native app build or store release is implied by these changes.
