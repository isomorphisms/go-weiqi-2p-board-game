# First Stones on Android

The launcher opens the packaged `assets/index.html` in Android System WebView. DOM storage keeps progress on the device. The app requests no permissions. Network loading, external navigation, ordinary file reads and content providers are disabled. Keep all page scripts and resources inside the APK.

`window.PebbleVoice.say(text)` reads one prompt of up to 512 characters. A new prompt replaces the previous one. `stop()` clears queued speech. `status()` returns `waiting`, `ready` or `missing`. The worker gives the system speech service eight seconds to initialize, retaining the latest prompt. It prefers the current voice when the engine reports an installed English voice that works offline. It otherwise looks for another such voice. Playback uses 90% of the preferred speech rate. Missing voices and synthesis failures leave the text usable.

The bridge reports engine status without a playback-complete event. After a
child asks to hear a line, the page checks for failure every half second for
up to 30 seconds. It reports a service still waiting at 10 seconds. Changing
the prompt, muting, opening the map or leaving the page cancels the check and
clears the notice. Automatic coaching never starts these checks.

Putting the app in the background stops narration. Closing the activity releases
the speech service and WebView. To check an update on Android, keep the old
app installed and update it in place. Check that lesson progress survives.
In airplane mode with local English speech data, tap Pip once during startup
and listen for the line. Without local English speech data, the same single tap
should show a short text notice. Try muting or changing lessons while speech
starts and check that no old notice appears.
