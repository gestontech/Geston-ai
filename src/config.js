import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT || 3000),
  verifyToken: process.env.VERIFY_TOKEN || '',
  whatsappToken: process.env.WHATSAPP_TOKEN || '',
  phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
  apiVersion: process.env.WHATSAPP_API_VERSION || 'v22.0',
  provider: (process.env.AI_PROVIDER || 'gemini').toLowerCase(),
  geminiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
  groqKey: process.env.GROQ_API_KEY || '',
  groqModel: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
  botName: process.env.BOT_NAME || 'GESTON',
  language: process.env.BOT_LANGUAGE || 'French'
};
