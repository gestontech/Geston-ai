import express from 'express';
import { config } from './config.js';
import { generateReply } from './ai.js';
import { sendText, sendImage } from './whatsapp.js';
import { findCommonsImage } from './images.js';
import { transcribeWhatsAppAudio } from './voice.js';
import { getHistory, addMessage } from './memory.js';

const app = express();
app.use(express.json({ limit: '2mb' }));

app.get('/', (_req, res) => res.send(`${config.botName} is running.`));

app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  if (mode === 'subscribe' && token === config.verifyToken) return res.status(200).send(challenge);
  return res.sendStatus(403);
});

app.post('/webhook', async (req, res) => {
  // Acknowledge quickly; process the webhook after returning 200.
  res.sendStatus(200);
  try {
    const entries = req.body?.entry || [];
    for (const entry of entries) {
      for (const change of entry.changes || []) {
        const value = change.value;
        for (const message of value?.messages || []) {
          await handleMessage(message);
        }
      }
    }
  } catch (error) {
    console.error('Webhook processing error:', error.message);
  }
});

async function handleMessage(message) {
  const sender = message.from;
  if (!sender) return;

  if (message.type === 'image') {
    await sendText(sender, 'Merci pour la photo ! Dans cette première version, je peux recevoir le message, mais l’analyse des images sera ajoutée ensuite. 😊');
    return;
  }

  let userText = '';
  if (message.type === 'text') {
    userText = message.text?.body || '';
  } else if (message.type === 'audio' || message.type === 'voice') {
    try {
      userText = await transcribeWhatsAppAudio(message.audio?.id || message.voice?.id);
      if (!userText) {
        await sendText(sender, 'Je n’ai pas réussi à comprendre ce vocal. Peux-tu le renvoyer ou écrire ton message ?');
        return;
      }
    } catch (error) {
      console.error('Audio transcription failed:', error.message);
      await sendText(sender, 'Je reçois ton vocal, mais la transcription n’est pas encore disponible. Vérifie que la clé Groq est configurée.');
      return;
    }
  } else {
    await sendText(sender, 'Pour le moment, envoie-moi un texte ou un vocal. 😊');
    return;
  }

  // Image request: search Commons and send the result.
  if (looksLikeImageRequest(userText)) {
    const query = extractImageQuery(userText);
    try {
      const image = await findCommonsImage(query);
      if (image) {
        await sendImage(sender, image.url, `${image.title}\nSource: ${image.source}\nLicence: ${image.license}`);
      } else {
        await sendText(sender, `Je n’ai pas trouvé d’image pour « ${query} ». Essaie une autre formulation.`);
      }
    } catch (error) {
      console.error('Image search failed:', error.message);
      await sendText(sender, 'La recherche d’image est momentanément indisponible.');
    }
    return;
  }

  const history = getHistory(sender);
  try {
    const reply = await generateReply(history, userText);
    addMessage(sender, 'user', userText);
    addMessage(sender, 'assistant', reply);
    await sendText(sender, reply);
  } catch (error) {
    console.error('AI reply failed:', error.message);
    await sendText(sender, 'Je rencontre un petit problème technique. Réessaie dans quelques instants. 🙏');
  }
}

function looksLikeImageRequest(text) {
  return /(?:envoie|montre|donne|cherche|voir).{0,35}(?:photo|image|illustration)|(?:photo|image) de/i.test(text);
}
function extractImageQuery(text) {
  return text
    .replace(/^(?:geston[, ]*)?(?:envoie|montre|donne|cherche|je veux voir)\s+(?:moi\s+)?(?:une?\s+)?(?:photo|image)\s+(?:de|du|des|d')?/i, '')
    .replace(/^(?:une?\s+)?(?:photo|image)\s+(?:de|du|des|d')?/i, '')
    .trim() || 'nature';
}

app.listen(config.port, () => {
  console.log(`${config.botName} server listening on port ${config.port}`);
});
