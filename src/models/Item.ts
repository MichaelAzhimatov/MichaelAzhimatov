export interface Item {
  id: string;
  barcode: string;
  name: string;
  description?: string;
  baseQuantity: number;
  currentQuantity: number;
  unit: string;
  category?: string;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  isCustom: boolean;
}

export interface CreateItemInput {
  barcode: string;
  name: string;
  description?: string;
  baseQuantity?: number;
  unit?: string;
  category?: string;
}
