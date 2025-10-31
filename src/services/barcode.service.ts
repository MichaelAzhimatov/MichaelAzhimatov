import { Camera } from 'react-native-vision-camera';

export type BarcodeFormat =
  | 'qr'
  | 'ean-13'
  | 'ean-8'
  | 'upc-a'
  | 'upc-e'
  | 'code-128'
  | 'code-39'
  | 'code-93'
  | 'codabar'
  | 'itf'
  | 'pdf417'
  | 'aztec'
  | 'data-matrix';

export interface BarcodeResult {
  value: string;
  format: BarcodeFormat;
  timestamp: Date;
}

/**
 * Barcode Service
 * Handles barcode scanning functionality
 */
class BarcodeService {
  private listeners: Array<(barcode: BarcodeResult) => void> = [];

  /**
   * Request camera permissions
   */
  async requestCameraPermission(): Promise<boolean> {
    try {
      const permission = await Camera.requestCameraPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  }

  /**
   * Check camera permission status
   */
  async checkCameraPermission(): Promise<boolean> {
    try {
      const status = await Camera.getCameraPermissionStatus();
      return status === 'granted';
    } catch (error) {
      console.error('Error checking camera permission:', error);
      return false;
    }
  }

  /**
   * Handle barcode detected
   */
  onBarcodeDetected(barcode: BarcodeResult): void {
    this.listeners.forEach(listener => listener(barcode));
  }

  /**
   * Subscribe to barcode scans
   */
  subscribe(callback: (barcode: BarcodeResult) => void): () => void {
    this.listeners.push(callback);

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  /**
   * Clear all listeners
   */
  clearListeners(): void {
    this.listeners = [];
  }

  /**
   * Validate barcode format
   */
  isValidBarcode(value: string): boolean {
    if (!value || value.length < 3) return false;

    // Check if it's alphanumeric
    const alphanumericRegex = /^[a-zA-Z0-9-_]+$/;
    return alphanumericRegex.test(value);
  }

  /**
   * Format barcode for display
   */
  formatBarcode(value: string, format: BarcodeFormat): string {
    switch (format) {
      case 'ean-13':
      case 'ean-8':
        return value.replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3');
      case 'upc-a':
        return value.replace(/(\d{3})(\d{5})(\d+)/, '$1-$2-$3');
      default:
        return value;
    }
  }
}

export default new BarcodeService();
