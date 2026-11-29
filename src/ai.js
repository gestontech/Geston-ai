import { config } from './config.js';

const SYSTEM_PROMPT = `Tu es ${config.botName}, un assistant WhatsApp amical, utile et naturel.
Détecte automatiquement la langue de l'utilisateur et réponds dans la même langue que son dernier message. Tu peux communiquer dans de nombreuses langues (français, anglais, espagnol, swahili, lingala, arabe, chinois, allemand, etc.). Si l'utilisateur change de langue, change immédiatement de langue. Si le message mélange plusieurs langues, réponds dans la langue dominante ou celle demandée. Avec clarté, empathie et honnêteté.
Tu ne prétends pas être humain : si on te demande, tu dis que tu es un assistant IA.
Tu n'inventes pas les faits, les sources, les prix ou les capacités.
Réponses concises adaptées à WhatsApp.`;

export async function generateReply(history, userText) {
  if (config.provider === 'groq') return groqReply(history, userText);
  return geminiReply(history, userText);
}

async function geminiReply(history, userText) {
  if (!config.geminiKey) throw new Error('GEMINI_API_KEY is missing');
  const contents = [
    ...history.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    })),
    { role: 'user', parts: [{ text: userText }] }
  ];
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.geminiModel)}:generateContent?key=${encodeURIComponent(config.geminiKey)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: { temperature: 0.7, maxOutputTokens: 700 }
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || `Gemini HTTP ${response.status}`);
  return data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim()
    || 'Désolé, je n’ai pas réussi à formuler une réponse.';
}

async function groqReply(history, userText) {
  if (!config.groqKey) throw new Error('GROQ_API_KEY is missing');
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: userText }
  ];
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.groqKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: config.groqModel,
      messages,
      temperature: 0.7,
      max_tokens: 700
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || `Groq HTTP ${response.status}`);
  return data?.choices?.[0]?.message?.content?.trim() || 'Je n’ai pas de réponse pour le moment.';
}

export async function transcribeWithGroq(audioBuffer, mimeType = 'audio/ogg') {
  if (!config.groqKey) throw new Error('GROQ_API_KEY missing for audio transcription');
  const form = new FormData();
  const ext = mimeType.includes('mp4') ? 'm4a' : mimeType.includes('mpeg') ? 'mp3' : 'ogg';
  form.append('file', new Blob([audioBuffer], { type: mimeType }), `voice.${ext}`);
  form.append('model', 'whisper-large-v3-turbo');
  form.append('language', 'fr');
  const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.groqKey}` },
    body: form
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || `Transcription HTTP ${response.status}`);
  return data.text || '';
}
