# Love Church Production Displays — project notes for Claude

Read this first. It's the hand-off from the sessions that built the app (Oct 2026),
so a new session (for example, on the church's Claude account) starts with the context.

## Who and what

- **Owner/designer:** Jozef Kuehn, Broadcast Director, Love Church Elkhorn South (LCES).
  David is the Technical Director. Jozef keeps overall admin in the app and that must
  never be changeable: his account has `owner: true` and the server refuses edits,
  demotion, PIN changes or removal of the owner by anyone (see `server/auth.js`). Keep it that way.
- **What it is:** a self-hosted, auto-updating dashboard app for the church's
  production TVs, like MxU. A Node/Express + WebSocket server on a **Mac mini**
  (`192.168.10.193:8080`, reserve this address; since Oct 29 on **Wi-Fi** with .193 set by hand,
  because its Ethernet port had no internet; Ethernet is set to automatic) pushes a snapshot every second to
  every screen. TVs open `/display` and the control app is `/admin`.
- **Weekly gatherings** are called **Encounters** (from Jan 3, 2027: Sunday 8:00 / 9:30 / 11:00; the
  **11:00 isn't streamed live**, Resi replays an earlier stream then; before that 8:30 / 10:00 / 11:45, with the 11:45 unstreamed and sometimes recorded). **Event nights** (REV Rally,
  All-In Leadership Night, VALOR, Radiant) run like a service but aren't streamed.

## How Jozef works (please follow)

- He is precise and iterative and designs layouts in a mock **builder** (an artifact,
  see "Tools outside the repo"), then sends them back to be applied. Apply his
  layouts exactly.
- **Nothing may be cut off** on a screen (wireless list, worship direction, song
  text, run of show). Blocks scale or reflow; the live run of show stays windowed.
- **Time of day is always hh:mm:ss.**
- Song **Feel** text always **starts with the tempo**.
- Use PCO's names and order for positions (e.g. PCO "Video Director" = TECHNICAL DIRECTOR).
- Explain in plain words; he's not a developer but runs the Terminal steps you give.
  Commands must be copy-paste ready with real values (no `<placeholders>`; zsh
  breaks on `<`).
- **Never save, commit or repeat credentials or PINs** pasted in chat. PCO
  client ID and secret are typed into Admin → Settings on the Mac; PINs into the app.

## Run, test, ship

```
npm install
node server/index.js            # http://localhost:8080  (data in ./data)
LCD_DATA_DIR=/tmp/x PORT=8099 node server/index.js   # throwaway test instance
```

- Sample mode (built-in Oct 25 plan + demo clock) runs without Planning Center.
- **Updates are not automatic.** After you push to `main`, Jozef runs
  `bash scripts/update.sh` on the Mac (or Admin → Settings → Update). It backs up
  `data/`, downloads the zip from GitHub, runs `npm install` and restarts the
  launchd service. `data/` (settings, PINs, photos, layouts he changed) is never
  touched. See UPDATING.md.
- Check old TV browsers: TV pages are rewritten for old JS at serve time
  (`server/legacy.js`, esbuild target chrome58). Still avoid CSS that old browsers
  lack, like `inset` and flex `gap`. The oldest TV is a 2016 Fire TV Stick (Chrome 59);
  the Samsungs are Tizen 5.5 (Chrome 69).
- Commit with clear messages and push to `main`.

## Layout of the code

- `server/index.js`: Express routes, WebSocket, **migrations** (gated by
  `db.data.profilesVersion` (now 16), `rolesVersion` (5) and config flags; newer migrations must run
  after older ones), `sendTo()` (picks each screen's layout; midweek swap).
- `server/engine.js`: the snapshot: Encounters, phases (pre → preshow → live),
  live item (follows FOH ProPresenter by presentation name, or manual), item
  remaining, subs, recording, rehearsal clock, midweek, event nights, photos.
- `server/defaults.js`: default dashboards (`w(id,type,x,y,w,h,opts)` on a 24×12 grid,
  8 rows for Compact 1920×720), roles and permissions, `LAYOUT_REVISIONS` (bump a key to push a
  re-designed default layout to existing installs once).
- `public/widgets.js`: every widget (`W.<type>`), plus `fitBox` (scale to fit).
  `public/admin.js` is the control app; `WIDGETS` + `WIDGET_DESC` describe the
  widgets for the layout editor. **Add a description for any new widget.**
- `server/sources/`: `pco.js` (Planning Center Services; paced under 100 req/20 s,
  retries 429), `propresenter.js` (FOH = auditorium `192.168.10.204:51090`;
  `/v1/status/slide` returns empty there, so slide text comes from the active
  presentation + slide index), `shure.js`/`wireless.js` (mic/IEM RF + battery),
  `photocache.js`, `ghphotos.js`, `slack.js` (unused: no Slack app token).
- `server/tvs.js`, `server/tv/*`, `tv/`, `server/stream.js`: the TV layer (power,
  launch, Sunday 5:00–15:00 schedule; other days, only for Encounter-like plans (worship /
  production / service management / broadcast people scheduled), on 30 min before the first
  PCO call time that day and off at 23:00) and TV apps. See docs/TV-SETUP.md.

## Network (Mac mini)

- Since Oct 29 the Mac runs on **Wi-Fi, 192.168.10.193 set by hand** (Wi-Fi: Manual,
  mask 255.255.255.0, router 192.168.10.1, DNS 192.168.10.1 + 1.1.1.1). Ethernet is set to
  automatic (DHCP) so a plugged-in cable can't clash with .193. On this Mac en1 = Wi-Fi,
  en0 = Ethernet. Display and system sleep are off (`pmset sleep 0`).
- Still to do: have the network admin **reserve .193 for the Mac's Wi-Fi MAC**
  (`networksetup -getmacaddress Wi-Fi`), and fix the Ethernet port (cable preferred). To move
  back to the cable:
  `sudo networksetup -setdhcp Wi-Fi; sudo networksetup -setmanual Ethernet 192.168.10.193 255.255.255.0 192.168.10.1; sudo networksetup -setdnsservers Ethernet 192.168.10.1 1.1.1.1`
- Lessons: `setmanualwithdhcprouter` left the subnet mask blank, so traffic to the TVs went out
  the wrong interface. The church Wi-Fi rejected a hand-set address until router and DNS were
  set explicitly.
- TV apps load the dashboard from the address the TV used to reach the Mac, and the Mac
  prefers its 192.168.10.x address (`server/tvs.js` `serverBase`/`displayUrl`). This fixed the
  Dock showing black after the move to Wi-Fi.
- The Samsung app's hello is matched by IP, then by MAC (and the saved IP is updated). If a TV
  has no MAC saved and its address changes, it shows as unknown (the Dock, Nov 4: .232 → .205).
- Check commands (Mac):
  `echo "Mac: $(ipconfig getifaddr en1)"; ping -c 3 -t 4 192.168.10.205 | tail -1; curl -s -o /dev/null -m 4 -w "Dock: %{http_code}\n" http://192.168.10.205:8001/api/v2/`
  `curl -s -o /dev/null -m 3 -w "Roku: %{http_code}\n" http://192.168.10.249:8060/query/device-info`
  App log: `~/Documents/Love_Church_Production_Displays/data/logs/server.log`.
- Update: `cd ~/Documents/Love_Church_Production_Displays && bash scripts/update.sh`, then
  "Launch all now" in Admin → Displays (the Roku stream takes ~1 min).

## Screens (all run independently over the network; nothing via the switcher)

| TV | Device | How | Dashboard |
|---|---|---|---|
| Broadcast Top | TCL 48FS3750 Roku TV `.249` | Roku app plays an HLS stream the Mac renders (headless Chrome + bundled ffmpeg) | Broadcast Control |
| Broadcast Audio | Samsung UN43TU8000 `.250` | Tizen app (LC Displays) | Broadcast Audio |
| The Dock (Wi-Fi) | Samsung UN65TU850D `.205` (was .232; address is automatic, ask David to reserve it), MAC 4C:C9:5E:80:1E:CF | Tizen app | The Dock |
| Green Room | Samsung UN55TU8000 | Tizen app (**not set up yet**) | The Greenroom |
| Pre-/Post-Show | 2016 Fire TV Stick + Dell monitor | Fully Kiosk 1.59.2 (last for Android 5) | Pre-/Post-Show Teleprompter |
| Service Producer (+ other new sticks, TBD) | Fire TV Stick HD (2nd gen), **Vega OS** 2.x | Built-in browser (no Fully Kiosk on Vega); not on the Mac's TV schedule; keep-awake in the page | Service Producer |

Samsung signing: Tizen Studio is on the Mac. A certificate's distributor device-ID list
can't be edited: make a new profile (LoveChurch2, 3…) reusing
`~/SamsungCertificate/LoveChurch/author.p12` and list **every** TV's DUID
(Dock `KLCPHIWA3IAY2`, Broadcast Audio `SHCMGLVRZTPGC`). Current profile: **LoveChurch2**.

## Features and decisions (don't undo without asking)

- **Dashboards** (locations): Broadcast (Broadcast Control, Broadcast Audio), The Dock,
  The Greenroom, FOH (FOH Audio, FOH Audio Compact, Service Producer, FOH ProP,
  Lighting, Lighting Compact), Stage (Stage Display), Pre-/Post-Show (Teleprompter),
  plus the shared **Midweek** dashboard (`location: '_Midweek'`, hidden from the room picker).
  Designed so far: Broadcast Control, Broadcast Audio, The Dock, The Greenroom,
  Teleprompter, FOH Audio, Midweek. **Lighting** (`lighting`, 1920×1080), **FOH Audio Compact** (`foh-audio-compact`) and
  **Lighting Compact** (`lighting-compact`, compact 1920×720 grid: `style.compact`, 8 rows)
  exist as starting layouts for Jozef to design. Room-picker order is `DASH_ORDER` in index.js. **FOH ProP** (`foh`) was designed by Jozef in the
  control app, so its layout lives only in the Mac's `data/`. Never bump
  `LAYOUT_REVISIONS` for `foh.*` (that would overwrite his layout); ask him for a copy
  (Displays → export, or read it from his data) if the defaults should match.
- **Face cards** follow PCO teams/positions; looks per block (portrait / badge / round / fill);
  names never cover faces.
- **Speaking mics** HH-1, HH-2, TEACH, BP-1, BP-2: only assigned ones show; several handed
  out back to back combine into one MIC CHANGE banner.
- **Keep-awake** (Dec 6, 2026; `public/keepawake.js`, loaded by display.html and chooser.html): Vega OS
  Fire TV Sticks (built-in browser, no Fully Kiosk) went to Ambient Experience/standby. Each screen asks for
  a Screen Wake Lock (needs https, so usually unavailable on the Mac's http address) and plays a 3 KB muted
  looping video (`keepawake.mp4`/`.webm`), 2 px in the corner, restarted if it stops; if autoplay is blocked it
  starts on the first key press. `?keepawake=0` turns it off per screen (remembered). Skipped for admin
  previews, the Roku stream page, and the video part in the Samsung app (it turns the screen saver off itself).
  Status shows per screen in Admin → Displays → Screens. If it doesn't hold, next step is a Vega app (not built).
  Dec 6 test (Service Producer Vega stick): status "video playing", but the stick still went blank at its
  5-minute Ambient timer, so the tiny muted video isn't enough there. Added `?keepawake=2` (test mode,
  remembered): video full-screen at 1% opacity on top (no pointer events), with sound on (silent track;
  muted until a key press if the browser blocks sound). **Result: it works** (stick stayed on the dashboard
  well past its 5-min Ambient and 15-min sleep timers). Admin → Displays → Screens now has a per-screen
  **Keep awake** dropdown (Normal / Strong (for Vega Fire TV Sticks) / Off; stored as
  `devices[id].keepAwakeMode`, sent to the screen on every connect as `keepawake-mode`, so it doesn't rely on
  the stick's local storage). Use Strong for every Vega stick. Dec 6: the Dock (Samsung) still went to a black
  screen with "Samsung" on it, even though the Tizen app turns the screen saver off once at start; the page's
  keep-awake now also runs in the Samsung app when a mode is picked in the dropdown (default there is still
  skipped). Try Normal first on Samsungs; Strong only if needed (untested on Tizen: a full-screen video could
  in theory show as a black layer). Result: pending.
  Dec 10: Service Producer went dark again at ~5 min (its Ambient timer) with Strong running and sound on, so
  the earlier success wasn't reliable. Amazon developer-forum threads (not official docs) say Vega apps and
  web views can't keep the screen awake (wake lock ignored; only real media sessions hold it) and the longest
  Ambient setting is 8 hours, no "never". Plan: set the stick's Ambient and sleep timers to their longest and
  press a remote button when opening the dashboard; if that isn't enough, use a device that runs Fully Kiosk
  for that screen. A Vega app likely wouldn't help. A woken or restarted Vega stick still lands on the
  home screen; someone has to reopen the dashboard.
- **Messages** clear after 1 minute by default.
- **Christmas animations** (Dec 21, 2026; `server/festive.js` decides when, `public/festive.js` draws): 89 scenes
  (names in `server/festive.js`, art in `public/festive.js` + `public/festive-more.js` + `public/festive-extra.js` + `public/festive-silly.js` + `public/festive-team.js`; same order in both), shuffled, every 3 min on all screens together, in December only. Only
  Pre-Encounter and Live: never Preshow (or the minute before it) or Midweek. A message, mic change or
  preshow warning in the screen's message bar holds one back or ends it. **Everything plays in Pre-Encounter and Live,
  nothing in Preshow** (Jozef, Dec 23). Switching that off on the Animations page (`festive.sillyInLive`) keeps the 16 silly ones (SILLY)
  and the team elves out of Live.
  The 25 **team elves** (TEAM) pause from 5 min before the start until Live (Jozef: 5:30-6:25 for a 6:30): cartoon elves with the photo faces of whoever is serving at that Encounter, in
  their real roles (`snap.people`), 24 s instead of 15. Every night, from call time (or earlier if needed to fit
  before preshow), all 25 play first; a screen reports each one that really played (`festive-played`,
  `db.festiveNights`). Then two others, one face-mixing team scene, and so on. The first 4 (real roles) play once a night. Face positions: `server/seed/faces.json` (`photos.faceFor`). Keep faces off
  the joke scenes.
- **Animations page** (Jan 2, 2027; its own tab in the control app, admins; `viewAnimations` in admin.js): status + Stop (2 min) + master switch,
  a switch per kind (`festive.off`, `CATS`), how often, coming up, and every animation to watch in a little screen (`public/fx-preview.html`)
  before **Play on all screens**. API: `/api/festive`, `/status`, `/test`, `/stop`. Jozef wants controls intuitive: plain words, save on change.
  "On days without an Encounter" (`festive.midweek`, off by default; Jozef, Jan 2) lets them play on the Midweek dashboard.
  Order (his): Love Church, yearly theme, Team on top, then creative and quirky; months and events below.
  **Christmas is December by the calendar** (`inSeason`, `isDecember`), no dates to set; a rehearsal on a December day outside December doesn't
  bring it back either (on Jan 2 they were still playing; an old saved last day was the likely cause, not confirmed on the Mac).
- **Year-round animations** (Dec 29, 2026): outside the Christmas season the screens play
  `YEAR` + `YEAR2` + `MONTHS` + `EVENTS`/`EVENTS2` from `server/festive.js`; art in `public/festive-year.js` (YEAR, then EVENTS) and
  `public/festive-year2.js` (YEAR2, February, EVENTS2) and
  `public/festive-year3.js` (March–November, EVENTS3), **same order**. Rotation: team, brand, creative, quirky, then this month's theme. Quirky ones stay out of Live. Never in Preshow.
  - **Monthly themes** (Jozef approved the calendar in `MONTHS`; October includes pumpkins): a month's scenes only exist **in that month**, not even
    under Play one now before it. All built: February in festive-year2.js, March–November
    (6 scenes each, `MONTHS_MORE`) in festive-year3.js. January uses the Mission Mentality scenes, December is Christmas.
  - **Hard rule (Jozef): no animation in Preshow, ever.** Pre-Encounter and Live only. Checked on the server and again on each screen.
  - **Event announcements**: all upcoming events play **back to back**, soonest first, timed so the last one ends as preshow starts
    (`snap.nextPreshowMs`), and every 10 minutes (`eventMinutes`) counted back from there, in Pre-Encounter and Live (`eventRun`).
    "N to preshow" warnings in the message bar don't stop a run (it sits above the bar); producer messages and mic changes do.
    Each event is 10 seconds (18 with faces) with no pause between (Jozef, Dec 29: quicker; `quick()` speeds up the drawn scene). **One animation per event in each run, always** (Jozef, Dec 29), also on its own day; an event with several (REV, Easter) takes turns from run to run.
  - **Special events** (Jozef): the date must be on the art, they may play up to and including the day, and **never after**
    (`until`), starting **6 weeks out** (`EVENT_WEEKS`, Jozef). A changed date needs new art. Built through Apr 22 (`EVENTS3`).
    March and April dates come from Creative's folders and were **not in Planning Center yet on Dec 29: check each there before it starts** (REV Baptism Night
    Mar 10 starts Jan 27). Mother's Day, Father's Day, July 4 and Thanksgiving only play the week before (`weeks: 1`). Not built: LOL events (Jozef cut
    Love Out Loud), Vision Sunday Nov 14 and later SZN dates.
    Dates: Planning Center first (Creative's dated SZN folders in Drive can be out of date: the fast moved
    from 7 days, Jan 6-13, to 3 days, Jan 5-7, on Dec 27, and the folder names never changed).
  - **Verses** on the art are NLT, word for word (checked Dec 29, 2026).
  - **Real places** (Jozef, Dec 29): City lights and Fader skyline show the real downtown Omaha (Fader skyline to one height scale); keep the Mutual of Omaha
    tower off to the side, never the focus. No WOODMEN lettering on that tower (Jozef, Dec 29); no building names in Fader skyline. Doors open shows the real LCES front (from photos) with the official sign logo (`logos.loveChurch`). Number charts write minor as `6m`.
  - **REV** uses REV's own art (`public/festive-img`: sneaker and Earth from their Good News Shoes set; crown and hand logos in festive-art.js). VALOR uses its own mark and lettering.
  - **Look**: Creative's SZN 27.1 guide (palette at the top of festive-year.js). Drive: the "SZN 1" folder. Mission Mentality runs all year.
    Use Creative's official logo files, never redraw them. In the L the up arrow is taller than the side arrow.
  - **Type**: Awesome Serif Bold Regular + Neue Haas, stored as finished phrases in `public/festive-art.js`. Jozef says logos and
    fonts are cleared for this (Dec 29). Still never add the font files to the repo. New wording needs the fonts from Jozef again.
  - **Names must be readable** (Jozef, Dec 29): show people in groups that hold still (`pages()` in festive-year.js), never as a fast scrolling strip.
  - **Faces** include the Content team's video and photo positions (`people.content`, not the photo booth); no photo = initials.
  - Church appropriate only (no potty humor, nothing scary, no jokes about Jesus, Scripture, worship, prayer or baptism). Jozef cut: Serve One
    Sit One, the outreach boats, Love Out Loud, the team huddle. "The Gameplan is Simple." is about Self-Fed and studying the Bible, not ESSENTIALS.
- **Permissions** are tiers per role, editable by admins in Admin → Permissions. FOH Audio =
  messages + all mics/IEMs + speaking mics; producers more; Recording the 11:45 =
  Broadcast Producer; Rehearsal = admins.
- **Rehearsal mode** (admin): runs the Sunday clock midweek for testing.
- **Recording the 11:45**: Cams 1–3, Broadcast ProP, Broadcast Audio, Broadcast Producer
  stay; from the last worship song before the Message through Post Host;
  Broadcast Control/Audio skip Preshow.
- **Subs**: per Encounter or all day, pick a team first; suggestions are people PCO has
  in that position first, then the team. Communicators are narrower (hosts ↔ hosts only, else
  that exact position).
- **Photos**: order is uploaded (Admin → People) → Slack → Planning Center (hourly) for
  anyone without Slack; per person "Use their Planning Center photo instead". The Mac has
  **no Slack token**; Slack photos come from a **weekly scheduled Claude task** (Sat 4:13 PM
  Central) that uses the Slack connector and `scripts/slack_photos.py`, pushes to
  `server/seed/photos` + `server/seed/slack-photos.json`, and the Mac pulls changes from
  GitHub hourly (`ghphotos.js`). If the account changes, recreate that task.
- **Song bank**: the song repository is **`server/seed/song-repository.md`** in this repo (moved
  out of Claude memory on Nov 6, 2026; that is now the only copy, so edit songs there, from a
  church-account Claude session with this repo, and push). Format: `## Title`, `- Progression
  (chart, key, tempo): …`, `- Feel: <tempo>; …`. `scripts/songbank_from_md.py` turns it into
  `server/seed/songbank.json`; a scheduled Claude task on the church account (Thu + Sat 14:37:00
  Central) regenerates and pushes it if it changed; the Mac checks GitHub hourly (`ghsongs.js`):
  adds new songs, updates changed ones, never overwrites a song edited in Admin → Songs. The
  weekly Encounter package task reads the same file.
- **Message notes** widget (for FOH ProP): PCO Message item's Details, or typed on the
  Live page; highlights and scrolls to the paragraph matching the ProPresenter slide.
- **Midweek** (Mon–Sat, no Encounter that day, no rehearsal): every TV shows the
  Midweek dashboard: This week (Services plans for this campus, next 7 days; PCO Calendar
  too if the PCO login is allowed to read it), clock/date, announcements (Live page), messages.
- **Radiant** is the women's ministry (formerly Agape; Jozef, Dec 29, 2026: only ever call it Radiant). Planning Center's service type may still
  have the old name; `eventName()` in `pco.js` changes it on the way in.
- **Event nights**: if a plan for REV 380989, All-In 1367267, VALOR 1718542, Radiant
  1207771 or Special Events 1492353 (Settings list; added Nov 18 for Heart & Soul Worship Night;
  Special Events take the plan's title as the event name) is dated today, screens run that plan, unstreamed, **no preshow**
  (Pre-VALOR → Live), Live until PCO's end time, and "Encounter" labels become the event name.
  An event preshow is optional and fired by hand on the Live tab: "Start 10:00 countdown"
  (e.g. on the all-team call) sets the start 10 min out; the 3:00 preshow starts by itself at
  3:30 to go and ends 0:30 before the start. "Fire preshow now" starts it early/late by hand
  and moves the start to 0:30 after it ends
  (`schedule.eventPreshowSeconds` 180, `eventPreshowGapSeconds` 30; `db.startCtl`).
  "Streamed tonight" checkbox (Live tab, event nights; `db.streamedEvents`): stream starts with
  the preshow (3:30 before the start) and ends at PCO's end time; stream timers show again.
  Optional "from"/"to" times next to the checkbox override both (added Nov 18; stored as
  `streamedEvents[date] = { from, to }`).
  "Preshow at" (hh:mm:ss) + "length" (m:ss) on the Live tab (added Nov 18; `db.eventPreshow[date] =
  { at, seconds }`): the preshow starts by itself then for the first start after it; the start
  stays PCO's time; length applies to tonight's preshow (default `eventPreshowSeconds`).
  **"Preshow ends" in Schedule → Special Events runs the preshow on event nights too** (Dec 29, 2026), per
  Encounter, at `preshowSeconds` (4:30). Before that it was ignored on event nights: on Christmas Eve the
  teleprompter never went to Preshow unless "Preshow at" was set on the Live tab before each Encounter.
  Order: fired by hand → countdown → Live tab "Preshow at" → Schedule. Both blank = no preshow (VALOR, REV).
- **Moved Sunday start times** (Jan 3, 2027: PCO has 8:00 / 9:30 / 11:00): a PCO start the Schedule doesn't
  know still gets a preshow ending 0:30 before it (`encountersFor`), unless the Encounter in that spot has none.
  Stream times are estimated from the Encounter in that spot until Jozef confirms them ("These are right").
- **2027 Sunday times** (Jozef, Dec 29, 2026; `sunday2027Times`, `sunday2027Fix3`): Encounters run 75 min. Live in Resi:
  7:50–9:15 and 9:20–10:45 (pre-roll 10 min before; both 1:25, same length on purpose. Resi needs a full 5 minutes between live
  streams on the same encoder: 4 is refused). **The 11:00 isn't live**: Resi replays at 10:50 AM and always at 4:50 PM (10 min before the Encounter, because the recording includes the pre-roll). Resi can't change the start time of an event already posted to Facebook/YouTube: make a new one and remove the old. The
  11:00 has no stream in the app but **does run the 4:30 preshow** on the screens (Jozef, Dec 29: likely streamed in Season 2; `preshowAt11`). The minutes after an Encounter end when the next stream starts (`liveUntil`).
- **Schedule page** (rebuilt Dec 29, 2026; Jozef: least setup possible): "Next up" (what the screens will do) +
  tabs **Standard Sunday**, **Special Events**, **More settings**. `server/schedule.js` `dayRows()` works out every
  Encounter: a date's own entry (`schedule.overrides[date].encounters`) → PCO's times + the event's usual setup
  (`schedule.eventPresets[typeId]`: start, run, preshow, streamed; "Always do this for …") → Standard Sunday.
  Events in PCO for the next 60 days list themselves (`pco.fetchUpcoming`). Regular events default to no preshow
  and not streamed. End = run time typed for that date, else PCO's end time. Unconfirmed estimates carry `est`.
  Preshow length can be set per Encounter (`preshowSeconds`).
- **"NEEDS YOU" message on Broadcast Top** (`snap.attention`, `attention()` in schedule.js; `#attention` in
  display.html): yellow bar on top, dashboard shrinks under it. Only profile `broadcast`, only Pre-Encounter and
  Midweek, never Preshow or Live. Next 7 days: PCO not connecting, unconfirmed Resi estimates, unknown Encounter,
  streamed without a preshow, start different from PCO; today/tomorrow: message notes missing, songs without a
  progression or feel. "Ignore" on the Schedule page hides one; Schedule → More settings turns whole kinds off for the banner
  (`schedule.attentionOff`, kinds in `ATTENTION_KINDS`), and the Schedule page still lists them. Off in sample mode.
- **"+5 minutes"** (Live tab, while Live): keeps the screens Live longer for that Encounter (`db.runLong`).
- **Timing (Nov 15, 2026):** screens get the Mac's time (Mac clock checked: correct, network
  time on). Pushes are lined up to the second (`schedulePush`), screens skip stale snapshots, and
  Admin → Displays shows each screen's delay. Broadcast Top's Roku video ran ~8 s behind (HLS), so
  its stream page gets snapshots `streamLeadSeconds` ahead (Settings, default 5; Jozef tunes it
  against a watch). ProPresenter timers and slide changes can't be sent ahead.
- Sunday Encounters service type: **427029** (`ES | Sunday Encounters`). LCNO = the
  North Omaha campus (excluded).

## Still to do

- Design dashboards: Lighting, FOH Audio Compact, Lighting Compact (starting layouts exist),
  Service Producer, Stage Display.
- Set up the Green Room Samsung (new certificate profile with all three DUIDs).
- Band call time (default 4 min before start): Jozef to confirm.
- Watch the first real event night (VALOR) and the first real midweek day. VALOR Oct 29 was
  the first real run of the 10:00 countdown, auto-preshow and stream timers: ask Jozef how they behaved.
- Offered, not decided: "Add a communicator for today" on Live → Subs (subs only replace
  people today); a manual IEM battery check-off (Lectrosonics Duet is one-way, no data); a
  per-dashboard "Ignore midweek" switch for browser-driven screens.
- Vega OS sticks: keep-awake Strong mode works (Dec 6); set it for each new Vega stick. A Vega app is only
  worth it if it could reopen the dashboard after a restart. Jozef's first take (Dec 6, not verified in Amazon's docs):
  keep-screen-on API unknown; the app probably **can't start on its own**; a web view inside the app
  probably works (same engine as Silk), so it could load the dashboard like the Samsung app; install
  ourselves (developer mode, not the Appstore); TV power via HDMI-CEC probably works. Check each in
  Amazon's Vega developer docs before building. Pre-/Post-Show is still the old 2016 stick (Fully Kiosk).
  Service Producer is a Vega stick; which other screens are Vega is still to confirm. Jozef (Dec 6): when a
  Vega stick wakes up it lands on the home screen, so the dashboard has to be reopened by hand. That makes
  staying awake essential, and an app that can't start itself wouldn't fix the wake-up case.
- Reserve IPs: Mac .193 (Wi-Fi MAC), Dock .205, and Green Room / Preshow once set up.
- Moved to the church's Claude account (Nov 6): photo task and song sync run there; delete the
  old tasks on Jozef's personal account. If the repo is ever transferred to a church org, update
  the repo address in `scripts/update.sh`, `server/index.js` (version check),
  `server/sources/ghphotos.js` and `ghsongs.js`.

## Tools outside the repo (from the earlier sessions)

The mock **Dashboard Builder**, the read-only **Dashboard Review** (+ PDF) and the
interactive **Control App Demo** were Claude artifacts in Jozef's personal account.
They aren't in the repo. If they're needed again, rebuild from `public/widgets.js` +
`public/display.css` and the profiles in `server/defaults.js`.
