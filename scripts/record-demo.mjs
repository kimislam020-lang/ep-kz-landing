import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright-core';
import ffmpegPath from 'ffmpeg-static';

const URL = 'http://localhost:5173/';
const OUT_DIR = 'D:\\ep lending';
const TMP_VIDEO_DIR = path.join(OUT_DIR, 'tmp-video');
const FINAL_MP4 = path.join(OUT_DIR, 'EP_KZ_Client_Showcase.mp4');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CLICK_OPTS = { force: true, timeout: 8000 };

async function smoothScrollTo(page, yTarget, durationMs = 1150) {
  await page.evaluate(
    async ({ target, duration }) => {
      const start = window.scrollY;
      const dist = target - start;
      const t0 = performance.now();
      const ease = (t) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      await new Promise((resolve) => {
        const step = (now) => {
          const p = Math.min(1, (now - t0) / duration);
          window.scrollTo(0, start + dist * ease(p));
          if (p < 1) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });
    },
    { target: yTarget, duration: durationMs },
  );
}

async function smoothScrollToSelector(page, selector, offset = -64, durationMs = 1200) {
  const y = await page.evaluate(
    ({ sel, off }) => {
      const el = document.querySelector(sel);
      if (!el) return window.scrollY;
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      return Math.max(0, Math.min(maxY, el.getBoundingClientRect().top + window.scrollY + off));
    },
    { sel: selector, off: offset },
  );
  await smoothScrollTo(page, y, durationMs);
}

async function smoothDrag(page, x1, y1, x2, y2, steps = 22) {
  await page.mouse.move(x1, y1);
  await page.mouse.down();
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const ease = 1 - Math.pow(1 - t, 3);
    await page.mouse.move(x1 + (x2 - x1) * ease, y1 + (y2 - y1) * ease);
    await sleep(18);
  }
  await page.mouse.up();
}

async function main() {
  const res = await fetch(URL);
  if (!res.ok) throw new Error(`Dev server returned HTTP ${res.status}`);

  fs.rmSync(TMP_VIDEO_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_VIDEO_DIR, { recursive: true });

  console.log('Launching Chrome (hardware GPU WebGL) for 1280x720 recording...');
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: [
      '--headless=new',
      '--window-size=1280,720',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--use-gl=angle',
      '--disable-blink-features=AutomationControlled',
      '--autoplay-policy=no-user-gesture-required',
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    reducedMotion: 'no-preference',
    recordVideo: {
      dir: TMP_VIDEO_DIR,
      size: { width: 1280, height: 720 },
    },
  });

  const page = await context.newPage();
  const video = page.video();

  console.log('00. Recording light CAD Intro...');
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await sleep(3400);

  console.log('01. Recording EP-01 Interactive 360° 3D Model...');
  const canvasBox = await page.locator('canvas').first().boundingBox();
  if (canvasBox) {
    const cx = canvasBox.x + canvasBox.width * 0.5;
    const cy = canvasBox.y + canvasBox.height * 0.5;
    await sleep(1400);
    await smoothDrag(page, cx + 130, cy, cx - 170, cy - 20, 24);
    await sleep(500);
  }

  await page.getByRole('button', { name: 'Ж/Д узел' }).click(CLICK_OPTS);
  await sleep(1450);
  await page.getByRole('button', { name: /Каркас/ }).click(CLICK_OPTS);
  await sleep(1050);
  await page.getByRole('button', { name: /Объём/ }).click(CLICK_OPTS);
  await sleep(1000);
  await page.getByRole('button', { name: /Презентация/ }).click(CLICK_OPTS);
  await sleep(850);
  await page.getByRole('button', { name: 'Изометрия' }).click(CLICK_OPTS);
  await sleep(1150);

  console.log('02. Recording About (#about)...');
  await smoothScrollToSelector(page, '#about', -60, 1150);
  await sleep(1200);

  console.log('03. Recording Services (#services)...');
  await smoothScrollToSelector(page, '#services', -60, 1150);
  await sleep(750);
  await page.getByRole('button', { name: /Комплексная ПСД/ }).first().click(CLICK_OPTS);
  await sleep(1000);

  console.log('04. Recording Portfolio EP-01 Drone-Orbit Transitions...');
  await smoothScrollToSelector(page, '#projects', -64, 1250);
  await sleep(900);
  const firstNextDrone = page.locator('#projects button[aria-label="Перелететь к боковому ракурсу"]').first();
  await firstNextDrone.click(CLICK_OPTS);
  await sleep(1450);
  await firstNextDrone.click(CLICK_OPTS);
  await sleep(1450);

  console.log('05. Recording ProjectDrawer Album & Plan-Scheme...');
  await page.locator('#projects button:has-text("Открыть альбом")').first().click(CLICK_OPTS);
  await sleep(950);
  const drawerNextDrone = page.locator('[role="dialog"] button[aria-label="Перелететь к боковому ракурсу"]').first();
  await drawerNextDrone.click(CLICK_OPTS);
  await sleep(1400);
  await page.locator('[role="dialog"] button[role="tab"]:has-text("План-схема")').click(CLICK_OPTS);
  await sleep(1150);
  await page.keyboard.press('Escape');
  await sleep(650);

  console.log('06. Recording Process (#process)...');
  await smoothScrollToSelector(page, '#process', -60, 1250);
  await sleep(1050);

  console.log('07. Recording Documents (#documents)...');
  await smoothScrollToSelector(page, '#documents', -60, 1150);
  await sleep(1200);

  console.log('08. Recording Contact & Footer (#contact)...');
  await smoothScrollToSelector(page, '#contact', -60, 1250);
  await sleep(900);
  const maxY = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  );
  await smoothScrollTo(page, maxY, 850);
  await sleep(1200);

  console.log('Finalizing WebM...');
  await page.close();
  await context.close();
  await browser.close();

  const rawWebm = await video.path();
  console.log(`Raw WebM: ${rawWebm}`);

  if (!ffmpegPath) throw new Error('ffmpeg-static binary path missing!');
  console.log(`Transcoding -> ${FINAL_MP4}`);
  const ff = spawnSync(
    ffmpegPath,
    [
      '-y',
      '-i',
      rawWebm,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-r',
      '30',
      '-crf',
      '20',
      '-preset',
      'fast',
      '-movflags',
      '+faststart',
      FINAL_MP4,
    ],
    { stdio: 'inherit' },
  );

  if (ff.status !== 0) throw new Error(`ffmpeg exited with code ${ff.status}`);

  fs.rmSync(TMP_VIDEO_DIR, { recursive: true, force: true });
  const stats = fs.statSync(FINAL_MP4);
  console.log(`DONE! ${FINAL_MP4} (${(stats.size / (1024 * 1024)).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
