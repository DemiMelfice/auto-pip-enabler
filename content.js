(async () => {
  const NATIVE = `native:${location.hostname}`, PROBED = `probed:${location.hostname}`;
  const saved = await chrome.storage.local.get([NATIVE, PROBED]);
  if (saved[NATIVE]) return; // Native auto-PiP works here: stay out of the way for good.

  let forced = false, armed = false, ours = null, timer;
  const off = new AbortController();
  const save = async (key) => { try { await chrome.storage.local.set({ [key]: Date.now() }); } catch {} }; // Throws once the extension is reloaded.
  const playing = () => [...document.querySelectorAll('video')].find((v) => !v.paused && !v.ended && v.readyState > 1);

  async function enter() {
    const video = playing();
    if (!video || ours || document.pictureInPictureElement) return;
    ours = video;
    video.disablePictureInPicture = false;
    try {
      await video.requestPictureInPicture();
      if (ours !== video) await document.exitPictureInPicture(); // User came back while it was opening.
    } catch { if (ours === video) ours = null; } // Chrome refused (blocked by the user, no metadata, ...).
  }

  // Chrome calls this on tab switch and allows PiP without a click; it is the mechanism YouTube uses.
  function arm() {
    if (!armed) navigator.mediaSession.setActionHandler('enterpictureinpicture', enter);
    armed = true;
  }

  // While the site forces PiP off, native auto-PiP is impossible, so unlock the video and take over.
  function unlock() {
    for (const video of document.querySelectorAll('video[disablepictureinpicture]')) {
      forced = true;
      video.disablePictureInPicture = false;
      arm();
    }
  }
  const observer = new MutationObserver(unlock);
  observer.observe(document, { childList: true, subtree: true, attributeFilter: ['disablepictureinpicture'] });
  unlock();
  // Site not forcing PiP off: leave one tab switch per week untouched to see if native auto-PiP works.
  if (Date.now() - (saved[PROBED] ?? 0) < 7 * 864e5) arm();

  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer);
    if (!document.hidden) {
      // Chrome closes PiP it opened itself, and exiting at the same moment hangs both. Only clean up what is left.
      timer = setTimeout(() => {
        if (ours && document.pictureInPictureElement === ours) document.exitPictureInPicture().catch(() => {});
        ours = null;
      }, 500);
    } else if (playing() && !document.pictureInPictureElement) {
      timer = setTimeout(() => {
        if (document.pictureInPictureElement && !ours && !forced) return standDown();
        if (!armed) { save(PROBED); arm(); }
        enter(); // Fallback for windows being minimized/covered; needs a recent click on the page.
      }, 700);
    }
  }, { signal: off.signal });

  document.addEventListener('leavepictureinpicture', () => { ours = null; }, { signal: off.signal });

  function standDown() {
    save(NATIVE);
    off.abort();
    observer.disconnect();
    const bar = document.createElement('button');
    bar.textContent = 'Native auto-PiP detected — this extension is no longer needed  ✕';
    bar.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2147483647;padding:12px 18px;border:0;border-radius:8px;background:#222;color:#fff;font:14px system-ui;cursor:pointer';
    bar.onclick = () => bar.remove();
    (document.fullscreenElement ?? document.body).append(bar);
  }
})();
