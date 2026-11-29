import { config } from './config.js';

const graphBase = `https://graph.facebook.com/${config.apiVersion}`;

async function graphFetch(path, options = {}) {
  const response = await fetch(`${graphBase}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${config.whatsappToken}`,
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || `WhatsApp API HTTP ${response.status}`);
  return data;
}

export async function sendText(to, text) {
  if (!config.phoneNumberId || !config.whatsappToken) throw new Error('WhatsApp credentials missing');
  return graphFetch(`/${config.phoneNumberId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: { body: String(text).slice(0, 4000) }
    })
  });
}

export async function sendImage(to, imageUrl, caption = '') {
  return graphFetch(`/${config.phoneNumberId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'image',
      image: { link: imageUrl, caption: caption.slice(0, 1000) }
    })
  });
}

export async function getMediaUrl(mediaId) {
  return graphFetch(`/${mediaId}`);
}

export async function downloadMedia(mediaUrl) {
  const response = await fetch(mediaUrl, {
    headers: { Authorization: `Bearer ${config.whatsappToken}` }
  });
  if (!response.ok) throw new Error(`Media download HTTP ${response.status}`);
  return {
    buffer: Buffer.from(await response.arrayBuffer()),
    mimeType: response.headers.get('content-type') || 'audio/ogg'
  };
}
