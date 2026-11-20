// Pre-submission check (DOCS/STORE_POLICIES.md): run with `npm run store:check`.
// Fails on placeholder content, missing translations/narration/stickers, banned SDKs,
// unexpected permission strings, and any AdSupport/AppTrackingTransparency linkage.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const problems: string[] = [];
const ok: string[] = [];
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p: string) => JSON.parse(read(p)) as Record<string, string>;
const LANGS = ['en', 'de', 'ja'];

// 1. Placeholder words anywhere user-visible.
const BANNED = /coming soon|lorem|ipsum|placeholder|\bTODO\b|\bTBD\b|test data|demnächst|近日公開/i;
const userText = [
  ...LANGS.flatMap((l) => Object.values(json(`src/i18n/locales/${l}.json`))),
  ...LANGS.flatMap((l) => Object.values(json(`src/i18n/locales/lessons/${l}.json`))),
];
const metaDir = path.join(ROOT, 'store/metadata');
if (fs.existsSync(metaDir)) {
  for (const loc of fs.readdirSync(metaDir)) {
    const d = path.join(metaDir, loc);
    if (!fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d)) userText.push(fs.readFileSync(path.join(d, f), 'utf8'));
  }
}
const bad = userText.filter((s) => BANNED.test(s));
if (bad.length) problems.push(`placeholder wording: ${bad.slice(0, 3).join(' | ')}`);
else ok.push(`no placeholder wording in ${userText.length} strings`);
if (userText.some((s) => s.includes('—'))) problems.push('em dash in user-visible text');

// 2. Every key in every language.
for (const kind of ['', 'lessons/']) {
  const en = Object.keys(json(`src/i18n/locales/${kind}en.json`));
  for (const l of ['de', 'ja']) {
    const keys = new Set(Object.keys(json(`src/i18n/locales/${kind}${l}.json`)));
    const missing = en.filter((k) => !keys.has(k));
    if (missing.length) problems.push(`${kind}${l}.json missing ${missing.length} keys (${missing.slice(0, 3).join(', ')})`);
  }
}
ok.push('locale keys checked');

// 3. Real assets, not placeholders.
const lessonsEn = json('src/i18n/locales/lessons/en.json');
const lessonIds = Object.keys(lessonsEn).filter((k) => k.startsWith('lesson.')).map((k) => k.slice(7));
for (const t of ['animals', 'dinosaurs', 'vehicles', 'monsters', 'space', 'ocean']) {
  const p = path.join(ROOT, `assets/content/art/themes/${t}.png`);
  if (!fs.existsSync(p) || fs.statSync(p).size < 4096) problems.push(`theme art missing or placeholder: ${t}`);
}
const stickerDir = path.join(ROOT, 'assets/content/stickers/lessons');
const missingStickers = lessonIds.filter((id) => !fs.existsSync(path.join(stickerDir, `${id}.png`)));
if (missingStickers.length) problems.push(`${missingStickers.length} lesson stickers missing (${missingStickers.slice(0, 3).join(', ')})`);
else ok.push(`${lessonIds.length} lesson stickers`);

// 4. Narration for every spoken key in every language.
const clipKey = (k: string) => k.replace(/\./g, '__');
const spoken = Object.keys(lessonsEn);
for (const l of LANGS) {
  const dir = path.join(ROOT, `assets/content/audio/${l}`);
  const have = fs.existsSync(dir) ? new Set(fs.readdirSync(dir).map((f) => f.replace(/\.m4a$/, ''))) : new Set<string>();
  const missing = spoken.filter((k) => !have.has(clipKey(k)));
  if (missing.length) problems.push(`${l}: ${missing.length} narration clips missing (${missing.slice(0, 2).join(', ')})`);
}
const clips = read('src/audio/clips.ts');
if (!/require\(/.test(clips)) problems.push('src/audio/clips.ts has no clips (run tools/voice)');
else ok.push('narration registry populated');

// 4b. The subset Japanese fonts cover every Japanese string (re-run tools/fonts/subset.py after copy changes).
try {
  const out = execFileSync('uv', ['run', '--quiet', '--with', 'fonttools', 'tools/fonts/coverage.py'], { cwd: ROOT }).toString().trim();
  ok.push(out);
} catch (e) {
  problems.push(`Japanese font subset: ${String((e as { stdout?: Buffer }).stdout ?? e).trim()}`);
}

// 5. No third-party analytics, ads, attribution or crash SDKs.
const pkg = JSON.parse(read('package.json'));
const deps = Object.keys({ ...pkg.dependencies });
const BANNED_DEPS = /analytics|firebase|sentry|bugsnag|crashlytics|amplitude|mixpanel|segment|appsflyer|adjust|branch|admob|ads|revenuecat|facebook|onesignal|datadog/i;
const badDeps = deps.filter((d) => BANNED_DEPS.test(d));
if (badDeps.length) problems.push(`banned SDKs: ${badDeps.join(', ')}`);
else ok.push(`${deps.length} dependencies, none for ads/analytics/attribution/crash reporting`);

// 6. Permission strings: camera + add-to-Photos only; no tracking.
const cfg = read('app.config.ts');
for (const key of ['NSMicrophoneUsageDescription', 'NSUserTrackingUsageDescription', 'NSLocationWhenInUseUsageDescription', 'NSContactsUsageDescription']) {
  if (cfg.includes(key)) problems.push(`unexpected purpose string ${key}`);
}
if (!/NSPrivacyTracking: false/.test(cfg)) problems.push('privacy manifest must declare NSPrivacyTracking false');
const plist = path.join(ROOT, 'ios/Scribbit/Info.plist');
if (fs.existsSync(plist)) {
  const p = fs.readFileSync(plist, 'utf8');
  const purposes = [...p.matchAll(/<key>(NS\w+UsageDescription)<\/key>/g)].map((m) => m[1]);
  const extra = purposes.filter((k) => !['NSCameraUsageDescription', 'NSPhotoLibraryAddUsageDescription'].includes(k!));
  if (extra.length) problems.push(`Info.plist has extra purpose strings: ${extra.join(', ')}`);
  else ok.push(`Info.plist purposes: ${purposes.join(', ')}`);
}

// 7. The built binary links neither AdSupport nor AppTrackingTransparency.
const apps = ['build/dd-release/Build/Products/Release-iphonesimulator/Scribbit.app', 'build/dd/Build/Products/Debug-iphonesimulator/Scribbit.app']
  .map((a) => path.join(ROOT, a)).filter((a) => fs.existsSync(a));
if (apps.length === 0) {
  problems.push('no built app to scan (npm run build:dev)');
} else {
  // Every Mach-O in the bundle (Debug builds keep the code in Scribbit.debug.dylib).
  const app = apps[0]!;
  const env = { ...process.env, DEVELOPER_DIR: process.env.DEVELOPER_DIR ?? '/Applications/Xcode-26.6.0.app/Contents/Developer' };
  const bins = [path.join(app, 'Scribbit'), ...fs.readdirSync(app).filter((f) => f.endsWith('.dylib')).map((f) => path.join(app, f))];
  const fw = path.join(app, 'Frameworks');
  if (fs.existsSync(fw)) {
    for (const f of fs.readdirSync(fw)) {
      const b = f.endsWith('.framework') ? path.join(fw, f, f.replace(/\.framework$/, '')) : path.join(fw, f);
      if (fs.existsSync(b) && fs.statSync(b).isFile()) bins.push(b);
    }
  }
  let links = '';
  let strings = '';
  for (const bin of bins) {
    try {
      links += execFileSync('xcrun', ['otool', '-L', bin], { env, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    } catch {
      continue; // not a Mach-O file
    }
    strings += execFileSync('strings', ['-a', bin], { maxBuffer: 512 * 1024 * 1024 })
      .toString()
      .split('\n')
      .filter((l) => /AdSupport|AppTrackingTransparency|advertisingIdentifier|ASIdentifierManager/.test(l))
      .join('\n');
  }
  if (/AdSupport|AppTrackingTransparency/.test(links)) problems.push('binary links AdSupport/AppTrackingTransparency');
  else if (strings) problems.push(`binary references tracking APIs: ${strings.split('\n').slice(0, 3).join(' | ')}`);
  else ok.push(`${path.basename(path.dirname(app))}: ${bins.length} binaries, no AdSupport, ATT or IDFA references`);
}

for (const m of ok) console.log(`  ✓ ${m}`);
for (const m of problems) console.log(`  ✗ ${m}`);
console.log(problems.length ? `\n${problems.length} problem(s)` : '\nstore check passed');
process.exit(problems.length ? 1 : 0);
