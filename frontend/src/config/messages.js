import id from "../locales/id/translation.json" with { type: "json" };

// Schemas and the API return plain Indonesian messages. Translate known
// messages at render time so existing form errors follow language changes.
export const validation = id.validation;

const messageKeys = new Map();
for (const group of ["validation", "messages"]) {
  for (const [key, text] of Object.entries(id[group])) {
    messageKeys.set(text, `${group}.${key}`);
  }
}

export function translateMessage(t, message, options) {
  const key = messageKeys.get(message);
  return key ? t(key, options) : message;
}
