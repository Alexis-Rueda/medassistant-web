import { Message } from './interfaces/message.interface';

const STORAGE_PREFIX = 'medassistant:conv';
const MAX_MESSAGES = 50;

export type StoredConversation = {
  messages: Message[];
  hiddenChips: number[];
};

function storageKey(sub: string | undefined, route: string): string | null {
  if (!sub) return null;
  return `${STORAGE_PREFIX}:${sub}:${route}`;
}

export function load(sub: string | undefined, route: string): StoredConversation | null {
  const key = storageKey(sub, route);
  if (!key) return null;

  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredConversation>;
    return {
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      hiddenChips: Array.isArray(parsed.hiddenChips) ? parsed.hiddenChips : [],
    };
  } catch {
    // sessionStorage bloqueado (modo privado) o JSON corrupto: la vista vive en memoria
    return null;
  }
}

export function save(
  sub: string | undefined,
  route: string,
  state: StoredConversation,
): void {
  const key = storageKey(sub, route);
  if (!key) return;

  try {
    const truncated: StoredConversation = {
      messages: state.messages.slice(-MAX_MESSAGES),
      hiddenChips: state.hiddenChips,
    };
    sessionStorage.setItem(key, JSON.stringify(truncated));
  } catch {
    // degradación a estado en memoria, sin error en consola
  }
}

export function clear(sub: string | undefined, route: string): void {
  const key = storageKey(sub, route);
  if (!key) return;

  try {
    sessionStorage.removeItem(key);
  } catch {
    // sessionStorage bloqueado: nada que borrar
  }
}
