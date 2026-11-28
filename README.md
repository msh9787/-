# ZIKR GAME | ذکر گیم
ذکر کریں، کھیلیں، اپنا ریکارڈ بنائیں۔

A gentle Islamic dhikr tapping game. Plain HTML, CSS and JavaScript. No build step, no dependencies, no internet needed once loaded.

## Important
Tapping a ball is a game action. It is not reciting dhikr and carries no spiritual reward. The Daily Target screen keeps game progress and a separate manual recitation counter apart on purpose.

## Run on a computer
    cd Zikr-Game
    python3 -m http.server 8080
Open http://localhost:8080 in Chrome. (index.html also opens by double-click, but the install and offline features need http://localhost or https.)

## Install on Android
1. Upload the whole folder to any HTTPS host (GitHub Pages, Netlify, Cloudflare Pages, your own server).
2. Open the link in Chrome on the phone.
3. Menu (three dots) > Install app, or Add to Home screen.
It then opens full screen, in portrait, and works offline.
To get a real APK, give the hosted link to pwabuilder.com.

## Files
- index.html, style.css, script.js: the game
- manifest.json, sw.js: PWA install and offline cache
- assets/icons: app icons
- assets/sounds: tap.wav, finish.wav (soft chimes), calm.wav (optional music, off by default)

## Features
Time Challenge (30/60/120 s), Endless Dhikr (speeds up gradually, pause/resume/restart, optional missed-ball lives), Easy/Medium/Hard, 10 points per ball, live per-phrase counters, results screen with share, saved best score, games played and totals, daily targets with editable goals, dark/light themes, sound, vibration, game speed and Arabic text size settings. All records are saved in the browser's localStorage on the device.

## Fonts
Arabic text uses fonts installed on the device (Amiri, Noto Naskh Arabic and similar; Android includes Noto Naskh Arabic). Nothing is downloaded.

## Dhikr phrases used
سُبْحَانَ اللّٰهِ · الْحَمْدُ لِلّٰهِ · اللّٰهُ أَكْبَرُ · لَا إِلٰهَ إِلَّا اللّٰهُ · أَسْتَغْفِرُ اللّٰهَ · اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ
They are defined once, in the D array at the top of script.js.
