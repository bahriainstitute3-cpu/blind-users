# Meri Aankh - AI Camera Assistant

## Deploy (Netlify, 5 min)
1. Is folder ko GitHub par push karo, phir Netlify > Add new site > Import from Git.
   (Drag-drop se functions nahi chalte, isliye Git ya Netlify CLI use karo.)
2. Site settings > Environment variables > `GEMINI_API_KEY` = tumhari key.
3. Redeploy. HTTPS link mobile Chrome mein kholo, camera allow karo.

## Local test
- Sirf frontend: `npx serve .` phir `http://localhost:3000` kholo, Settings mein key daalo (direct mode).
- Poora (function ke saath): `npm i -g netlify-cli`, `.env` mein `GEMINI_API_KEY=...`, phir `netlify dev`.

Note: `index.html` ko double-click (file://) se kholne par camera kaam nahi karta.
