import { ScanEntry } from './ScanEntry';

export type SessionStatus = 'active' | 'completed' | 'exported';

export interface Session {
  id: string;
  startTime: Date;
  endTime?: Date;
  entries: ScanEntry[];
  status: SessionStatus;
  totalItemsScanned: number;
  totalQuantityChange: number;
}

export interface SessionSummary {
  sessionId: string;
  duration: number; // in seconds
  totalScans: number;
  totalQuantity: number;
  uniqueItems: number;
  itemBreakdown: {
    itemId: string;
    itemName: string;
    totalQuantity: number;
  }[];
}
