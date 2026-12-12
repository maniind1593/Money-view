# Security and privacy - Mani Money

Mani Money is a personal expense tracker for Android. This page says what the app does with your data, how the APK is built, and why some automated scanner results can be ignored.

## Your data
- Entries, bills, remittances and settings are stored **only on your phone** (inside the app's private storage). There is no account, no server, no ads and no analytics.
- The app goes online for two things only: the live SAR/INR rate (open.er-api.com, with a jsDelivr fallback) and the update check (api.github.com). Nothing you enter is sent anywhere.
- Backups and CSV files are made only when you tap **Share backup** or **Export CSV**. You choose where they go. Temporary copies are deleted from the app cache.
- Android's cloud backup is switched off for this app (`allowBackup=false`).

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
A scanner flags many lines inside libraries (AndroidX, Capacitor and its plugins), not in this app's own code.

| Finding | Explanation |
|---|---|
| Biometric authentication, ECB mode, CBC padding, Android Keystore | Inside the fingerprint library. The app only calls its "verify identity" function. The library's credential-storage feature, where those findings sit, is never used. |
| Unvalidated or implicit intents, content provider query, external storage write, temp files | Library internals. The app writes only to its own private cache. |
| Exported activity | The launcher screen must be exported for the app to open. |
| FileProvider grantUriPermissions | Needed by the share sheet. Limited to the `cache/shared` and `files/exports` folders. |
| Microphone permission | Voice entry. |
| HTTP URL, hardcoded IP, addJavascriptInterface, reflection, sensitive logs | A demo page inside a Cordova library, a localhost address in a layout library, Capacitor's own web bridge, an unused HTTP plugin, and a library message string. |
| "v1 signature only" | Incorrect. The released APK has v2 and v3 signatures. |
| Not obfuscated | The app has no secrets or keys. Obfuscation is not enabled because it can break Capacitor plugins. |

## Reporting a problem
Open an issue at https://github.com/maniind1593/Money-view/issues. Please do not post private data in it.
