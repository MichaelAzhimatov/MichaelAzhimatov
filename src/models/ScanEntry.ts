import { Item } from './Item';

export interface ScanEntry {
  id: string;
  timestamp: Date;
  item: Item;
  quantityChange: number;
  voiceInput: string;
  parsedQuantity: number;
  confirmed: boolean;
  scanMethod: 'barcode' | 'voice' | 'manual';
}

export interface PendingScan {
  item: Item | null;
  barcode?: string;
  voiceInput: string;
  parsedQuantity: number;
  timestamp: Date;
}
