# Security and privacy - Pocket Money

Pocket Money is a personal expense tracker for Android. This page says what the app does with your data, how the APK is built, and why some automated scanner results can be ignored.

## Your data
- Entries, bills, remittances and settings are stored **only on your phone** (inside the app's private storage). There is no account, no server, no ads and no analytics.
- The app goes online for two things only: the live SAR/INR rate (open.er-api.com, with a jsDelivr fallback) and the update check (api.github.com). Nothing you enter is sent anywhere.
- Backups and CSV files are made only when you tap **Share backup** or **Export CSV**. You choose where they go. Temporary copies are deleted from the app cache.
- Android's cloud backup is switched off for this app (`allowBackup=false`).
- Before every update and before every restore, the app keeps an untouched **safety copy** of your data (Settings, Backup and Export). You can go back to it, and forward again.
- Backup files start with a small header (app, format, version, counts). A restore is refused when the counts do not match, so a cut-off or edited file cannot replace good data.
- If saved data ever cannot be read, it is never overwritten. An untouched copy is kept and can be shared for repair.

## Permissions
| Permission | Why |
|---|---|
| Internet | SAR rate and update check |
| Notifications | Bill reminders (details are hidden on the lock screen) |
| Microphone | Voice entry, asked only when you tap the mic |
| Biometric / fingerprint | Optional app lock |
| Receive boot completed, wake lock | Keeps bill reminders after a restart |

## App lock and screen protection
- The 4-digit PIN is stored as a salted PBKDF2 hash, never as text. Wrong tries are limited and the limit survives closing the app.
- **Protect screen** (on by default) blocks screenshots and hides the app in recent apps.
- The lock is a privacy lock. It is not encryption of the data on a rooted phone.

## How the APK is built
- Built by GitHub Actions as a **release** build: not debuggable, Android 7.0 or newer, signed with APK signature schemes v2 and v3. The build fails if any of these is not true.
- Every release shows the **SHA-256** of its APK. Check it before installing a file you received from someone else.
- Update links in the app are accepted only if they point at this repository's GitHub release downloads.

## Automated scanner results that can be ignored
Scanners that match text patterns flag many lines inside libraries (AndroidX, Capacitor, Cordova framework, Kotlin) and not this app's own code. Results for version 1.9.0 (score 41 of 100):

| Finding | Explanation |
|---|---|
| "Signed v2: no" and "v1 signature only" | **Incorrect.** The released APK contains an APK Signing Block with v2 and v3 signatures. Every release is checked with Android's own `apksigner verify`, and the result is printed in the release notes. If v2 or v3 is missing, the build fails. |
| Biometric authentication (199), CBC padding, Android Keystore | Inside AndroidX Biometric, the fingerprint library. The app only asks it to verify the fingerprint. No data is encrypted with it. |
| Unsafe native functions (`gets(`) | A Java method name in AndroidX and ConstraintLayout, not the C function. |
| Hardcoded IP 127.0.0.1 | A localhost address in a layout library's debug logging. |
| Sensitive data in logs | Library message strings. The app does not write PINs or entries to the log. |
| Insecure HTTP URL | Sample pages of an unused Cordova plugin. Removed from the APK from version 1.9.1. |
| Dynamic broadcast receiver, addJavascriptInterface | Cordova compatibility classes inside Capacitor, and Capacitor's own web bridge. |
| Content provider openFile | A class inside AndroidX WebKit. It is not registered in the manifest, so nothing can reach it. |
| WebView SSL error override | A text match inside Kotlin coroutines. The app does not override SSL errors. |
| Insecure random (`native-bridge.js`) | Capacitor uses it for message ids, not for security. The app's own PIN salt uses `crypto.getRandomValues`. |
| Exported activity | The launcher screen must be exported for the app to open. |
| FileProvider grantUriPermissions | Needed by the share sheet. The provider is not exported and only serves the `cache/shared` and `files/exports` folders. |
| Microphone permission | Voice entry, asked only when you tap the mic. |
| Not obfuscated | The app has no secrets or keys. Obfuscation is not enabled because it can break Capacitor plugins. |

## Reporting a problem
Open an issue at https://github.com/maniind1593/Money-view/issues. Please do not post private data in it.
