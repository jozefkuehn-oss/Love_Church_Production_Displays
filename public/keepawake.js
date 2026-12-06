/* Keep-awake for TV screens. Some streaming sticks (Fire TV on Vega OS, in its
   built-in browser) go to Ambient Experience or standby when they think nothing
   is happening, even with a dashboard on screen. Two ways to stop that:

   1. Screen Wake Lock (navigator.wakeLock). Browsers only offer it on https
      pages or localhost, so on the Mac's plain http address it's usually not
      available. Asked for on load and again whenever the page is shown.
   2. Backup: a tiny muted, looping video (/static/keepawake.mp4, 3 KB; .webm
      for browsers without H.264), nearly
      invisible in the bottom-right corner. Playing video counts as "something
      is happening" on most TVs. Restarted if it stops or stalls; if the
      browser blocks autoplay, it starts on the first remote key press.

   ?keepawake=2 is a stronger test mode: the video covers the whole screen
   at 1% opacity and plays with sound on (the sound is silence).

   Admin → Displays → Screens has a Keep awake choice per screen (Normal /
   Strong / Off); the Mac sends it whenever the screen connects.

   On by default. Add ?keepawake=0 to a screen's address to turn it off for
   that screen (remembered, like ?lock=1); ?keepawake=1 turns it back on.
   Skipped for admin previews (?preview=1) and the Mac's own Roku stream page
   (?stream=1). In the Samsung app the video is skipped unless a mode is picked
   in Admin → Displays: the app turns the TV's screen saver off itself, but the
   Dock still went to a black "Samsung" screen (Dec 6).

   Status: console lines starting "[keep-awake]", window.LCDKeepAwake.status(),
   and Admin → Displays → Screens (sent by display.js). */
(function () {
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  var params = new URLSearchParams(location.search);
  var preview = params.get('preview') === '1';
  var stream = params.get('stream') === '1';
  if (!preview && params.has('keepawake')) {
    var kv = params.get('keepawake');
    store.set('lcd_keepawake', kv === '0' ? '0' : kv === '2' ? '2' : '1');
  }
  // ?keepawake=2: stronger test mode for sticks that ignore the tiny video.
  // The video covers the whole screen at 1% (on top, can't be clicked) and
  // plays with sound on; its sound track is pure silence.
  // Admin → Displays can also set the mode per screen; the Mac sends it each
  // time the screen connects (setMode below), so it doesn't depend on the
  // stick remembering anything.
  var mode = store.get('lcd_keepawake') || '1';
  var strong = mode === '2';
  var soundOn = false; // strong mode: becomes true once unmuted playback is allowed
  var soundBlocked = false; // strong mode: sound refused until a remote key press
  var tv = String(params.get('tv') || store.get('lcd_tv') || '');

  var state = { off: '', lock: '', video: '' };
  var listeners = [];
  var last = '';
  function status() {
    if (state.off) return 'off (' + state.off + ')';
    var parts = [];
    if (state.video) parts.push('video ' + state.video + (strong && v ? ' (full-screen, ' + (soundOn ? 'sound on' : soundBlocked ? 'muted until a remote key press' : 'muted') + ')' : ''));
    if (state.lock) parts.push('wake lock ' + state.lock);
    return parts.join(' · ') || 'starting';
  }
  function report() {
    var s = status();
    if (s === last) return;
    last = s;
    try { console.log('[keep-awake] ' + s); } catch (e) {}
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](s); } catch (e) {}
    }
  }
  window.LCDKeepAwake = {
    status: status,
    onChange: function (fn) { listeners.push(fn); },
    setMode: function () {},
  };

  if (preview || stream) {
    state.off = preview ? 'admin preview' : 'Roku stream page';
    return report();
  }
  // A mode picked in Admin → Displays also applies in the Samsung app, which
  // otherwise relies on the TV's own screen-saver switch.
  var explicit = false;
  var samsung = /tizen/i.test(tv);
  window.LCDKeepAwake.setMode = function (m) {
    m = String(m);
    if (['0', '1', '2'].indexOf(m) < 0) return;
    store.set('lcd_keepawake', m);
    var first = !explicit;
    explicit = true;
    if (m !== mode || (first && samsung)) applyMode(m);
  };

  // ---- 1. Screen Wake Lock ----
  var lock = null;
  var asking = false;
  function requestLock() {
    if (!navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') {
      state.lock = window.isSecureContext === false ? 'not available (needs https)' : 'not supported';
      return report();
    }
    if (lock || asking || mode === '0' || document.visibilityState !== 'visible') return;
    asking = true;
    navigator.wakeLock.request('screen').then(
      function (l) {
        asking = false;
        lock = l;
        state.lock = 'on';
        report();
        l.addEventListener('release', function () {
          lock = null;
          state.lock = 'released';
          report();
        });
      },
      function (e) {
        asking = false;
        state.lock = 'refused (' + ((e && e.name) || 'error') + ')';
        report();
      }
    );
  }

  // ---- 2. Tiny looping video ----
  var v = null;
  var lastTime = -1;
  var stuck = 0;
  var waitingForKey = false;
  function setVideo(s) {
    state.video = s;
    report();
  }
  function play() {
    if (!v) return;
    if (strong && !soundOn && !soundBlocked) return playWithSound();
    v.muted = !soundOn;
    var p;
    try {
      p = v.play();
    } catch (e) {
      return setVideo('error (' + (e.name || 'play') + ')');
    }
    if (p && typeof p.then === 'function')
      p.then(
        function () {
          waitingForKey = false;
        },
        function (e) {
          if (e && e.name === 'NotAllowedError') {
            waitingForKey = true;
            setVideo('blocked, starts on the first remote key press');
          } else if (!(e && e.name === 'AbortError')) setVideo('error (' + ((e && e.name) || 'play') + ')');
        }
      );
  }
  // Strong mode: try with sound (silent track). Browsers often block that
  // until a button is pressed: then play muted meanwhile and try again with
  // sound on the first remote key press.
  function playWithSound() {
    v.muted = false;
    var p;
    try {
      p = v.play();
    } catch (e) {
      p = null;
    }
    var fallback = function () {
      soundBlocked = true; // play muted meanwhile; sound is tried again on a key press
      play();
    };
    if (p && typeof p.then === 'function')
      p.then(
        function () {
          soundOn = true;
          setVideo('playing');
        },
        function (e) {
          if (e && e.name === 'AbortError') return;
          fallback();
        }
      );
    else if (v.muted || v.paused) fallback();
    else soundOn = true;
  }
  function reload() {
    if (!v) return;
    try { v.load(); } catch (e) {}
    play();
  }
  function videoCss() {
    return strong
      ? 'position:fixed;left:0;top:0;width:100%;height:100%;object-fit:cover;opacity:0.01;pointer-events:none;z-index:2147483647;border:0;margin:0;padding:0;background:transparent'
      : 'position:fixed;right:0;bottom:0;width:2px;height:2px;opacity:0.01;pointer-events:none;z-index:2147483647;border:0;margin:0;padding:0;background:transparent';
  }
  var watchdog = null;
  function startVideo() {
    v = document.createElement('video');
    v.muted = true;
    v.loop = true;
    v.volume = 1;
    v.autoplay = true;
    v.setAttribute('muted', '');
    v.setAttribute('loop', '');
    v.setAttribute('autoplay', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.setAttribute('preload', 'auto');
    v.setAttribute('aria-hidden', 'true');
    v.setAttribute('tabindex', '-1');
    v.disableRemotePlayback = true;
    // In view (some browsers pause videos that are off screen) but nearly invisible.
    v.style.cssText = videoCss();
    v.addEventListener('playing', function () { setVideo('playing'); });
    v.addEventListener('pause', function () { if (!waitingForKey) setTimeout(play, 1000); });
    v.addEventListener('ended', function () { setTimeout(play, 200); }); // in case loop is ignored
    v.addEventListener('error', function () {
      setVideo('error (could not load the video)');
      setTimeout(reload, 10000);
    });
    // H.264 MP4 plays almost everywhere; WebM for browsers without H.264.
    var mp4 = v.canPlayType ? v.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"') : '';
    v.src = mp4 || !v.canPlayType || !v.canPlayType('video/webm') ? '/static/keepawake.mp4' : '/static/keepawake.webm';
    document.body.appendChild(v);
    play();
    // Watchdog: restart if paused, or if the clock hasn't moved (stalled).
    if (!watchdog) watchdog = setInterval(function () {
      if (!v || waitingForKey || document.visibilityState !== 'visible') return;
      if (v.paused) return play();
      var t = v.currentTime;
      stuck = t === lastTime ? stuck + 1 : 0;
      lastTime = t;
      if (stuck >= 2) {
        stuck = 0;
        setVideo('stalled, restarting');
        reload();
      }
    }, 5000);
  }
  function onInput() {
    if (mode === '0') return;
    if (v && strong && !soundOn) {
      waitingForKey = false;
      soundBlocked = false;
      playWithSound();
    } else if (v && (waitingForKey || v.paused)) {
      waitingForKey = false;
      play();
    }
    if (!lock) requestLock();
  }

  // Switch mode on a running page: 0 = off, 1 = tiny video, 2 = full-screen with sound.
  function applyMode(m) {
    mode = m;
    strong = m === '2';
    soundOn = false;
    soundBlocked = false;
    waitingForKey = false;
    if (m === '0') {
      state.off = 'turned off for this screen';
      if (v) {
        try { v.pause(); } catch (e) {}
        if (v.parentNode) v.parentNode.removeChild(v);
        v = null;
      }
      if (lock) {
        try { lock.release(); } catch (e) {}
      }
      return report();
    }
    state.off = '';
    if (!started) return start();
    requestLock();
    if (samsung && !explicit) return report();
    if (!v) return startVideo();
    v.style.cssText = videoCss();
    play();
    report();
  }

  var started = false;
  function start() {
    started = true;
    requestLock();
    if (samsung && !explicit) {
      state.video = 'not needed (Samsung app keeps the TV on)';
      report();
    } else startVideo();
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'visible' || mode === '0') return;
      requestLock();
      if (v && v.paused) play();
    });
    document.addEventListener('keydown', onInput, true);
    document.addEventListener('click', onInput, true);
    document.addEventListener('touchstart', onInput, { capture: true, passive: true });
    // Ask again now and then in case the lock was dropped without an event.
    setInterval(function () { if (!lock && mode !== '0') requestLock(); }, 60000);
  }
  function boot() {
    if (mode === '0') {
      state.off = 'turned off for this screen';
      return report();
    }
    start();
  }
  if (document.body) boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
