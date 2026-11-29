import { getMediaUrl, downloadMedia } from './whatsapp.js';
import { transcribeWithGroq } from './ai.js';

export async function transcribeWhatsAppAudio(mediaId) {
  const media = await getMediaUrl(mediaId);
  if (!media.url) throw new Error('WhatsApp did not return media URL');
  const downloaded = await downloadMedia(media.url);
  return transcribeWithGroq(downloaded.buffer, downloaded.mimeType);
}

// Voice synthesis is intentionally left as an integration point.
// Add a TTS provider only after selecting one and checking its free-tier limits.
export async function textToSpeech(_text) {
  throw new Error('Voice reply (TTS) is not configured yet.');
}
