# Auto-PiP Enabler

A tiny Chrome extension that makes Netflix enter native Picture-in-Picture when you switch tabs, and leave it when you come back, the way YouTube does. No dependencies, no build step, no data collection.

## Install

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the folder containing `manifest.json`.
4. Reload any open Netflix tabs, play something with sound, and switch to another tab.

If Chrome asks whether Netflix may enter Picture-in-Picture automatically, choose to allow it. If nothing happens, open the site information icon next to the address bar, then **Site settings**, and set **Automatic picture-in-picture** to **Allow**.

Requires Chrome 134 or later.

## Add another site

Add it to the `matches` line in `manifest.json`, then reload the extension:

```json
"matches": ["https://www.netflix.com/*", "https://www.example.com/*"],
```

## How it works

- Removes the `disablePictureInPicture` lock from the page's videos.
- Registers Chrome's `enterpictureinpicture` media session action, which lets a page open PiP on a tab switch without a click.
- **Steps aside when it is not needed.** If the site no longer locks PiP, one tab switch a week is left untouched. If PiP opens without the extension's help, it shows a one-time notice and stays off for that site. Reinstall the extension to reset this.

## Limits

- Chrome only opens PiP automatically when the video is playing with sound, and only on **tab** switches. When you minimize or fully cover the window, PiP opens only if you clicked the page in the last few seconds.
- The video must be in the page itself, not in an embedded frame.

## Privacy

The only permission is `storage`, used to remember two timestamps per site on your device. Nothing is sent anywhere.

Not affiliated with Netflix or Google.

## License

[MIT](LICENSE)
