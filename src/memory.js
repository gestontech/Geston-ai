// Lightweight in-memory conversation context.
// Memory resets when the server restarts. Replace with a database for production.
const conversations = new Map();

export function getHistory(userId) {
  return conversations.get(userId) || [];
}

export function addMessage(userId, role, content) {
  const history = getHistory(userId);
  history.push({ role, content });
  // Keep recent context only.
  conversations.set(userId, history.slice(-12));
}
