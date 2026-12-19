# First Stones on Android

The launcher opens the packaged `assets/index.html` in Android System WebView. DOM storage keeps progress on the device. The app requests no permissions. Network loading, external navigation, ordinary file reads and content providers are disabled. Keep all page scripts and resources inside the APK.

`window.PebbleVoice.say(text)` reads one prompt of up to 512 characters. A new prompt replaces the previous one. `stop()` clears queued speech. `status()` returns `waiting`, `ready` or `missing`. The worker gives the system speech service eight seconds to initialize, retaining the latest prompt. It prefers the current voice when the engine reports an installed English voice that works offline. It otherwise looks for another such voice. Playback uses 90% of the preferred speech rate. Missing voices and synthesis failures leave the text usable.

Putting the app in the background stops narration. Closing the activity releases the speech service and WebView. For device testing, try airplane mode with and without local English speech data, mute during startup, switch apps mid-prompt, then reopen and check saved progress.
