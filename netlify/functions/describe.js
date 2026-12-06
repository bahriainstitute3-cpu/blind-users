// Netlify Function: Gemini API key yahan server par rehti hai (browser ko nazar nahi aati)
const json = (statusCode, obj) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(obj)
});

async function callGemini(key, model, parts, useThinkingOff) {
  const generationConfig = { temperature: 0.3, maxOutputTokens: 1024 };
  if (useThinkingOff) generationConfig.thinkingConfig = { thinkingBudget: 0 };
  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts }], generationConfig })
    }
  );
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'POST use karein' });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return json(500, { error: 'Netlify mein GEMINI_API_KEY environment variable set nahi hai' });

  let body;
  try { body = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'Bad JSON' }); }

  const { image, prompt } = body;
  let model = String(body.model || 'gemini-3.5-flash-lite');
  if (!/^gemini-[\w.\-]+$/.test(model)) model = 'gemini-3.5-flash-lite';
  if (!image || !prompt) return json(400, { error: 'image aur prompt zaroori hain' });
  if (image.length > 4_000_000) return json(413, { error: 'Tasveer bohot bari hai' });

  const parts = [{ text: String(prompt).slice(0, 4000) }, { inline_data: { mime_type: 'image/jpeg', data: image } }];

  try {
    let res = await callGemini(key, model, parts, model.includes('2.5'));
    if (res.status === 400) res = await callGemini(key, model, parts, false); // thinking config support na ho to dobara
    const data = await res.json();
    if (!res.ok) return json(res.status, { error: data.error?.message || 'Gemini error' });
    const text = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join(' ').trim();
    if (!text) return json(502, { error: 'Gemini ne khali jawab diya (safety block ho sakta hai)' });
    return json(200, { text });
  } catch (e) {
    return json(500, { error: 'Server error: ' + e.message });
  }
};
