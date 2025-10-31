import { v4 as uuidv4 } from 'uuid';
import { Item } from '../models/Item';
import itemService from './item.service';

/**
 * Import/Export Service
 * Handles importing and exporting inventory data
 */

export interface ImportedRow {
  barcode: string;
  name: string;
  description?: string;
  quantity?: number;
  unit?: string;
  category?: string;
}

class ImportExportService {
  /**
   * Parse CSV content
   */
  parseCSV(csvContent: string): ImportedRow[] {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('CSV file must have at least a header row and one data row');
    }

    // Parse header
    const header = lines[0].split(',').map(h => h.trim().toLowerCase());

    // Map common header variations
    const headerMap: { [key: string]: string } = {
      barcode: 'barcode',
      'bar code': 'barcode',
      'bar-code': 'barcode',
      code: 'barcode',
      name: 'name',
      'item name': 'name',
      itemname: 'name',
      product: 'name',
      description: 'description',
      desc: 'description',
      quantity: 'quantity',
      qty: 'quantity',
      amount: 'quantity',
      count: 'quantity',
      unit: 'unit',
      units: 'unit',
      category: 'category',
      cat: 'category',
      type: 'category',
    };

    const mappedHeaders = header.map(h => headerMap[h] || h);

    // Parse data rows
    const items: ImportedRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = this.parseCSVLine(line);
      const row: any = {};

      mappedHeaders.forEach((key, index) => {
        if (values[index] !== undefined) {
          row[key] = values[index].trim();
        }
      });

      // Validate required fields
      if (!row.barcode || !row.name) {
        console.warn(`Skipping row ${i + 1}: missing barcode or name`);
        continue;
      }

      items.push({
        barcode: row.barcode,
        name: row.name,
        description: row.description || '',
        quantity: row.quantity ? parseFloat(row.quantity) : 0,
        unit: row.unit || 'units',
        category: row.category || '',
      });
    }

    return items;
  }

  /**
   * Parse a single CSV line (handles quoted values)
   */
  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current);
    return result;
  }

  /**
   * Parse JSON content
   */
  parseJSON(jsonContent: string): ImportedRow[] {
    try {
      const data = JSON.parse(jsonContent);

      if (!Array.isArray(data)) {
        throw new Error('JSON must be an array of items');
      }

      return data.map((item: any) => ({
        barcode: item.barcode || item.code || '',
        name: item.name || item.itemName || item.product || '',
        description: item.description || item.desc || '',
        quantity: parseFloat(item.quantity || item.qty || item.amount || 0),
        unit: item.unit || item.units || 'units',
        category: item.category || item.type || '',
      }));
    } catch (error) {
      throw new Error('Invalid JSON format');
    }
  }

  /**
   * Import items to inventory
   */
  async importItems(rows: ImportedRow[], mode: 'merge' | 'replace' = 'merge'): Promise<{
    imported: number;
    updated: number;
    skipped: number;
  }> {
    let imported = 0;
    let updated = 0;
    let skipped = 0;

    for (const row of rows) {
      try {
        // Check if item exists
        const existing = await itemService.getItemByBarcode(row.barcode);

        if (existing) {
          if (mode === 'merge') {
            // Update existing item
            await itemService.updateItem(existing.id, {
              name: row.name,
              description: row.description,
              baseQuantity: row.quantity || existing.baseQuantity,
              currentQuantity: row.quantity || existing.currentQuantity,
              unit: row.unit || existing.unit,
              category: row.category || existing.category,
            });
            updated++;
          } else {
            skipped++;
          }
        } else {
          // Create new item
          await itemService.createItem({
            barcode: row.barcode,
            name: row.name,
            description: row.description,
            baseQuantity: row.quantity,
            unit: row.unit,
            category: row.category,
          });
          imported++;
        }
      } catch (error) {
        console.error(`Error importing item ${row.barcode}:`, error);
        skipped++;
      }
    }

    return { imported, updated, skipped };
  }

  /**
   * Export items to CSV
   */
  exportToCSV(items: Item[]): string {
    const header = 'Barcode,Name,Description,Quantity,Unit,Category';
    const rows = items.map(item =>
      [
        item.barcode,
        `"${item.name}"`,
        `"${item.description || ''}"`,
        item.currentQuantity,
        item.unit,
        item.category || '',
      ].join(',')
    );

    return [header, ...rows].join('\n');
  }

  /**
   * Export items to JSON
   */
  exportToJSON(items: Item[]): string {
    const exportData = items.map(item => ({
      barcode: item.barcode,
      name: item.name,
      description: item.description,
      quantity: item.currentQuantity,
      unit: item.unit,
      category: item.category,
    }));

    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Generate sample CSV template
   */
  generateCSVTemplate(): string {
    return [
      'barcode,name,description,quantity,unit,category',
      '012345678901,"Apple Juice 1L","Fresh apple juice",50,units,Beverages',
      '012345678902,"Coca-Cola 330ml","Coca-Cola classic",100,units,Beverages',
      '012345678903,"Milk 2L","Fresh whole milk",30,units,Dairy',
    ].join('\n');
  }
}

export default new ImportExportService();
