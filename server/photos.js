// Name → starter-photo file lookup, shared by the engine and the admin API.
// Starter photos live in server/seed/photos/<slug>.jpg, where the slug is the
// name lowercased with accents and apostrophes dropped and every other run of
// non-letters turned into a hyphen ("Adé Idowu" → ade-idowu,
// "Mike O'Connell" → mike-oconnell, "Clyde Stackhouse Jr." → clyde-stackhouse-jr).
const fs = require('fs');
const path = require('path');

const SEED_PHOTO_DIR = path.join(__dirname, 'seed', 'photos');

function slugify(name) {
  return String(name || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Older builds used a slightly different rule; check it too so nothing breaks.
function legacySlug(name) {
  return String(name || '').toLowerCase().replace(/[^a-z ]/g, '').trim().replace(/\s+/g, '-');
}

function seedPhoto(name) {
  for (const s of [slugify(name), legacySlug(name)]) {
    if (s && fs.existsSync(path.join(SEED_PHOTO_DIR, s + '.jpg'))) return '/seed-photos/' + s + '.jpg';
  }
  return '';
}

let rosterCache = null;
// Everyone the app knows about even when they're not on today's plan: the
// serving roster that ships with the app (server/seed/roster.json).
function roster() {
  if (!rosterCache) {
    try {
      rosterCache = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed', 'roster.json'), 'utf8'));
    } catch (e) {
      rosterCache = [];
    }
  }
  return rosterCache;
}

// Where the face is in a photo, for the team elves (public/festive-team.js):
// [centre x %, centre y %, face height as % of the photo's width]. Measured once
// for the Slack photos (server/seed/faces.json: those three, then the photo's
// hash). A photo that's newer than its measurement gets null, and the screen
// uses the framing scripts/slack_photos.py crops to.
let faceMap = null;
const seedHash = {};
function faceFor(src) {
  const m = /^\/(seed-photos\/|photos\/gh-)([a-z-]+)\.jpg(?:\?v=(\w+))?$/.exec(src || '');
  if (!m) return null;
  if (!faceMap) {
    try {
      faceMap = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed', 'faces.json'), 'utf8'));
    } catch (e) {
      faceMap = {};
    }
  }
  const f = faceMap[m[2]];
  if (!f) return null;
  let v = m[3];
  if (m[1] === 'seed-photos/') {
    if (!(m[2] in seedHash)) {
      try {
        seedHash[m[2]] = require('crypto').createHash('sha1').update(fs.readFileSync(path.join(SEED_PHOTO_DIR, m[2] + '.jpg'))).digest('hex').slice(0, 12);
      } catch (e) {
        seedHash[m[2]] = '';
      }
    }
    v = seedHash[m[2]];
  }
  return v === f[3] ? f.slice(0, 3) : null;
}

module.exports = { faceFor, slugify, seedPhoto, roster, SEED_PHOTO_DIR };
