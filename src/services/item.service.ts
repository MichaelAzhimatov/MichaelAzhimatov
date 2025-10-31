import { v4 as uuidv4 } from 'uuid';
import { Item, CreateItemInput } from '../models/Item';
import { loadItems, saveItems, saveItem as saveItemToStorage } from '../utils/storage';

/**
 * Item Management Service
 * Handles CRUD operations for inventory items
 */
class ItemService {
  private items: Item[] = [];
  private initialized = false;

  /**
   * Initialize the service by loading items from storage
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      this.items = await loadItems();

      // If no items exist, load sample data
      if (this.items.length === 0) {
        this.items = this.getSampleItems();
        await saveItems(this.items);
      }

      this.initialized = true;
    } catch (error) {
      console.error('Error initializing item service:', error);
      this.items = this.getSampleItems();
    }
  }

  /**
   * Get all items
   */
  async getAllItems(): Promise<Item[]> {
    await this.initialize();
    return [...this.items];
  }

  /**
   * Get item by ID
   */
  async getItemById(id: string): Promise<Item | null> {
    await this.initialize();
    return this.items.find(item => item.id === id) || null;
  }

  /**
   * Get item by barcode
   */
  async getItemByBarcode(barcode: string): Promise<Item | null> {
    await this.initialize();
    return this.items.find(item => item.barcode === barcode) || null;
  }

  /**
   * Search items by name
   */
  async searchItemsByName(query: string): Promise<Item[]> {
    await this.initialize();
    const lowerQuery = query.toLowerCase();
    return this.items.filter(item =>
      item.name.toLowerCase().includes(lowerQuery) ||
      (item.description?.toLowerCase().includes(lowerQuery))
    );
  }

  /**
   * Create new item
   */
  async createItem(input: CreateItemInput): Promise<Item> {
    await this.initialize();

    const newItem: Item = {
      id: uuidv4(),
      barcode: input.barcode,
      name: input.name,
      description: input.description,
      baseQuantity: input.baseQuantity || 0,
      currentQuantity: input.baseQuantity || 0,
      unit: input.unit || 'units',
      category: input.category,
      createdAt: new Date(),
      updatedAt: new Date(),
      isCustom: true,
    };

    this.items.push(newItem);
    await saveItemToStorage(newItem);

    return newItem;
  }

  /**
   * Update item
   */
  async updateItem(id: string, updates: Partial<Item>): Promise<Item | null> {
    await this.initialize();

    const index = this.items.findIndex(item => item.id === id);
    if (index === -1) return null;

    this.items[index] = {
      ...this.items[index],
      ...updates,
      updatedAt: new Date(),
    };

    await saveItemToStorage(this.items[index]);
    return this.items[index];
  }

  /**
   * Update item quantity
   */
  async updateItemQuantity(id: string, quantityChange: number): Promise<Item | null> {
    await this.initialize();

    const item = this.items.find(i => i.id === id);
    if (!item) return null;

    return this.updateItem(id, {
      currentQuantity: item.currentQuantity + quantityChange,
    });
  }

  /**
   * Delete item
   */
  async deleteItem(id: string): Promise<boolean> {
    await this.initialize();

    const initialLength = this.items.length;
    this.items = this.items.filter(item => item.id !== id);

    if (this.items.length < initialLength) {
      await saveItems(this.items);
      return true;
    }

    return false;
  }

  /**
   * Get sample items for initial setup
   */
  private getSampleItems(): Item[] {
    const now = new Date();

    return [
      {
        id: uuidv4(),
        barcode: '012345678901',
        name: 'Apple Juice 1L',
        description: 'Fresh apple juice, 1 liter carton',
        baseQuantity: 50,
        currentQuantity: 50,
        unit: 'units',
        category: 'Beverages',
        createdAt: now,
        updatedAt: now,
        isCustom: false,
      },
      {
        id: uuidv4(),
        barcode: '012345678902',
        name: 'Coca-Cola 330ml',
        description: 'Coca-Cola classic, 330ml can',
        baseQuantity: 100,
        currentQuantity: 100,
        unit: 'units',
        category: 'Beverages',
        createdAt: now,
        updatedAt: now,
        isCustom: false,
      },
      {
        id: uuidv4(),
        barcode: '012345678903',
        name: 'Milk 2L',
        description: 'Fresh whole milk, 2 liter bottle',
        baseQuantity: 30,
        currentQuantity: 30,
        unit: 'units',
        category: 'Dairy',
        createdAt: now,
        updatedAt: now,
        isCustom: false,
      },
      {
        id: uuidv4(),
        barcode: '012345678904',
        name: 'Bread Loaf',
        description: 'Whole wheat bread loaf',
        baseQuantity: 25,
        currentQuantity: 25,
        unit: 'units',
        category: 'Bakery',
        createdAt: now,
        updatedAt: now,
        isCustom: false,
      },
      {
        id: uuidv4(),
        barcode: '012345678905',
        name: 'Bananas',
        description: 'Fresh bananas',
        baseQuantity: 15,
        currentQuantity: 15,
        unit: 'kg',
        category: 'Produce',
        createdAt: now,
        updatedAt: now,
        isCustom: false,
      },
    ];
  }

  /**
   * Reset all items to base quantity
   */
  async resetAllQuantities(): Promise<void> {
    await this.initialize();

    this.items = this.items.map(item => ({
      ...item,
      currentQuantity: item.baseQuantity,
      updatedAt: new Date(),
    }));

    await saveItems(this.items);
  }
}

export default new ItemService();
