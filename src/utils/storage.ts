import AsyncStorage from '@react-native-async-storage/async-storage';
import { Item } from '../models/Item';
import { Session } from '../models/Session';

const KEYS = {
  ITEMS: '@inventory_items',
  SESSIONS: '@inventory_sessions',
  CURRENT_SESSION: '@inventory_current_session',
  SETTINGS: '@inventory_settings',
};

/**
 * Storage utility for AsyncStorage operations
 */

// Items
export async function saveItems(items: Item[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.ITEMS, JSON.stringify(items));
  } catch (error) {
    console.error('Error saving items:', error);
    throw error;
  }
}

export async function loadItems(): Promise<Item[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.ITEMS);
    if (!data) return [];

    const items = JSON.parse(data);
    // Convert date strings back to Date objects
    return items.map((item: any) => ({
      ...item,
      createdAt: new Date(item.createdAt),
      updatedAt: new Date(item.updatedAt),
    }));
  } catch (error) {
    console.error('Error loading items:', error);
    return [];
  }
}

export async function saveItem(item: Item): Promise<void> {
  try {
    const items = await loadItems();
    const index = items.findIndex(i => i.id === item.id);

    if (index >= 0) {
      items[index] = item;
    } else {
      items.push(item);
    }

    await saveItems(items);
  } catch (error) {
    console.error('Error saving item:', error);
    throw error;
  }
}

export async function deleteItem(itemId: string): Promise<void> {
  try {
    const items = await loadItems();
    const filtered = items.filter(i => i.id !== itemId);
    await saveItems(filtered);
  } catch (error) {
    console.error('Error deleting item:', error);
    throw error;
  }
}

// Sessions
export async function saveSessions(sessions: Session[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
  } catch (error) {
    console.error('Error saving sessions:', error);
    throw error;
  }
}

export async function loadSessions(): Promise<Session[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.SESSIONS);
    if (!data) return [];

    const sessions = JSON.parse(data);
    return sessions.map((session: any) => ({
      ...session,
      startTime: new Date(session.startTime),
      endTime: session.endTime ? new Date(session.endTime) : undefined,
      entries: session.entries.map((entry: any) => ({
        ...entry,
        timestamp: new Date(entry.timestamp),
        item: {
          ...entry.item,
          createdAt: new Date(entry.item.createdAt),
          updatedAt: new Date(entry.item.updatedAt),
        },
      })),
    }));
  } catch (error) {
    console.error('Error loading sessions:', error);
    return [];
  }
}

export async function saveSession(session: Session): Promise<void> {
  try {
    const sessions = await loadSessions();
    const index = sessions.findIndex(s => s.id === session.id);

    if (index >= 0) {
      sessions[index] = session;
    } else {
      sessions.push(session);
    }

    await saveSessions(sessions);
  } catch (error) {
    console.error('Error saving session:', error);
    throw error;
  }
}

// Current session
export async function saveCurrentSession(session: Session | null): Promise<void> {
  try {
    if (session) {
      await AsyncStorage.setItem(KEYS.CURRENT_SESSION, JSON.stringify(session));
    } else {
      await AsyncStorage.removeItem(KEYS.CURRENT_SESSION);
    }
  } catch (error) {
    console.error('Error saving current session:', error);
    throw error;
  }
}

export async function loadCurrentSession(): Promise<Session | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.CURRENT_SESSION);
    if (!data) return null;

    const session = JSON.parse(data);
    return {
      ...session,
      startTime: new Date(session.startTime),
      endTime: session.endTime ? new Date(session.endTime) : undefined,
      entries: session.entries.map((entry: any) => ({
        ...entry,
        timestamp: new Date(entry.timestamp),
        item: {
          ...entry.item,
          createdAt: new Date(entry.item.createdAt),
          updatedAt: new Date(entry.item.updatedAt),
        },
      })),
    };
  } catch (error) {
    console.error('Error loading current session:', error);
    return null;
  }
}

// Settings
export async function saveSettings(settings: any): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
}

export async function loadSettings(): Promise<any> {
  try {
    const data = await AsyncStorage.getItem(KEYS.SETTINGS);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading settings:', error);
    return null;
  }
}

// Clear all data
export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove(Object.values(KEYS));
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
}
