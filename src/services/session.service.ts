import { v4 as uuidv4 } from 'uuid';
import { Session, SessionSummary } from '../models/Session';
import { ScanEntry } from '../models/ScanEntry';
import { Item } from '../models/Item';
import {
  loadCurrentSession,
  saveCurrentSession,
  saveSession,
  loadSessions,
} from '../utils/storage';

/**
 * Session Management Service
 * Handles inventory scanning sessions
 */
class SessionService {
  private currentSession: Session | null = null;

  /**
   * Initialize the service
   */
  async initialize(): Promise<void> {
    this.currentSession = await loadCurrentSession();
  }

  /**
   * Start a new session
   */
  async startSession(): Promise<Session> {
    // End current session if active
    if (this.currentSession && this.currentSession.status === 'active') {
      await this.endSession();
    }

    const newSession: Session = {
      id: uuidv4(),
      startTime: new Date(),
      entries: [],
      status: 'active',
      totalItemsScanned: 0,
      totalQuantityChange: 0,
    };

    this.currentSession = newSession;
    await saveCurrentSession(newSession);

    return newSession;
  }

  /**
   * Get current active session
   */
  getCurrentSession(): Session | null {
    return this.currentSession;
  }

  /**
   * Add entry to current session
   */
  async addEntry(entry: ScanEntry): Promise<Session | null> {
    if (!this.currentSession || this.currentSession.status !== 'active') {
      throw new Error('No active session');
    }

    this.currentSession.entries.push(entry);
    this.currentSession.totalItemsScanned += 1;
    this.currentSession.totalQuantityChange += entry.quantityChange;

    await saveCurrentSession(this.currentSession);
    return this.currentSession;
  }

  /**
   * Update last entry in session
   */
  async updateLastEntry(updates: Partial<ScanEntry>): Promise<Session | null> {
    if (!this.currentSession || this.currentSession.entries.length === 0) {
      return null;
    }

    const lastIndex = this.currentSession.entries.length - 1;
    const oldEntry = this.currentSession.entries[lastIndex];

    this.currentSession.entries[lastIndex] = {
      ...oldEntry,
      ...updates,
    };

    // Recalculate totals
    this.recalculateTotals();

    await saveCurrentSession(this.currentSession);
    return this.currentSession;
  }

  /**
   * Remove last entry from session
   */
  async removeLastEntry(): Promise<Session | null> {
    if (!this.currentSession || this.currentSession.entries.length === 0) {
      return null;
    }

    this.currentSession.entries.pop();
    this.recalculateTotals();

    await saveCurrentSession(this.currentSession);
    return this.currentSession;
  }

  /**
   * End current session
   */
  async endSession(): Promise<Session | null> {
    if (!this.currentSession) {
      return null;
    }

    this.currentSession.endTime = new Date();
    this.currentSession.status = 'completed';

    await saveSession(this.currentSession);
    await saveCurrentSession(null);

    const completedSession = this.currentSession;
    this.currentSession = null;

    return completedSession;
  }

  /**
   * Cancel current session (discard all entries)
   */
  async cancelSession(): Promise<void> {
    this.currentSession = null;
    await saveCurrentSession(null);
  }

  /**
   * Get session summary
   */
  getSessionSummary(session: Session): SessionSummary {
    const duration = session.endTime
      ? Math.floor((session.endTime.getTime() - session.startTime.getTime()) / 1000)
      : Math.floor((new Date().getTime() - session.startTime.getTime()) / 1000);

    // Group entries by item
    const itemMap = new Map<string, { itemName: string; totalQuantity: number }>();

    session.entries.forEach(entry => {
      const existing = itemMap.get(entry.item.id);
      if (existing) {
        existing.totalQuantity += entry.quantityChange;
      } else {
        itemMap.set(entry.item.id, {
          itemName: entry.item.name,
          totalQuantity: entry.quantityChange,
        });
      }
    });

    const itemBreakdown = Array.from(itemMap.entries()).map(([itemId, data]) => ({
      itemId,
      itemName: data.itemName,
      totalQuantity: data.totalQuantity,
    }));

    return {
      sessionId: session.id,
      duration,
      totalScans: session.totalItemsScanned,
      totalQuantity: session.totalQuantityChange,
      uniqueItems: itemMap.size,
      itemBreakdown,
    };
  }

  /**
   * Get all past sessions
   */
  async getPastSessions(): Promise<Session[]> {
    return await loadSessions();
  }

  /**
   * Export session data
   */
  exportSessionAsJSON(session: Session): string {
    const summary = this.getSessionSummary(session);

    return JSON.stringify({
      session: {
        id: session.id,
        startTime: session.startTime,
        endTime: session.endTime,
        status: session.status,
      },
      summary,
      entries: session.entries.map(entry => ({
        timestamp: entry.timestamp,
        item: {
          barcode: entry.item.barcode,
          name: entry.item.name,
        },
        quantity: entry.quantityChange,
        voiceInput: entry.voiceInput,
      })),
    }, null, 2);
  }

  /**
   * Export session as CSV
   */
  exportSessionAsCSV(session: Session): string {
    const lines = [
      'Timestamp,Barcode,Item Name,Quantity,Voice Input',
      ...session.entries.map(entry =>
        [
          entry.timestamp.toISOString(),
          entry.item.barcode,
          `"${entry.item.name}"`,
          entry.quantityChange,
          `"${entry.voiceInput}"`,
        ].join(',')
      ),
    ];

    return lines.join('\n');
  }

  /**
   * Recalculate session totals
   */
  private recalculateTotals(): void {
    if (!this.currentSession) return;

    this.currentSession.totalItemsScanned = this.currentSession.entries.length;
    this.currentSession.totalQuantityChange = this.currentSession.entries.reduce(
      (sum, entry) => sum + entry.quantityChange,
      0
    );
  }
}

export default new SessionService();
