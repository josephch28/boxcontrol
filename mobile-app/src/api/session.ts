import * as SecureStore from 'expo-secure-store';
import type { Usuario } from './types';

const TOKEN_KEY = 'boxcontrol_token';
const USER_KEY = 'boxcontrol_user';

export interface StoredSession {
  token: string;
  usuario: Usuario;
}

// Copia en memoria para que los interceptores de Axios no lean el almacenamiento seguro en cada petición.
let memoryToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export const session = {
  getToken: () => memoryToken,

  async load(): Promise<StoredSession | null> {
    const [token, rawUser] = await Promise.all([
      SecureStore.getItemAsync(TOKEN_KEY),
      SecureStore.getItemAsync(USER_KEY),
    ]);
    if (!token || !rawUser) return null;

    try {
      memoryToken = token;
      return { token, usuario: JSON.parse(rawUser) as Usuario };
    } catch {
      await session.clear();
      return null;
    }
  },

  async save({ token, usuario }: StoredSession): Promise<void> {
    memoryToken = token;
    await Promise.all([
      SecureStore.setItemAsync(TOKEN_KEY, token),
      SecureStore.setItemAsync(USER_KEY, JSON.stringify(usuario)),
    ]);
  },

  async clear(): Promise<void> {
    memoryToken = null;
    await Promise.all([SecureStore.deleteItemAsync(TOKEN_KEY), SecureStore.deleteItemAsync(USER_KEY)]);
  },

  setUnauthorizedHandler(handler: (() => void) | null) {
    onUnauthorized = handler;
  },

  notifyUnauthorized() {
    onUnauthorized?.();
  },
};
