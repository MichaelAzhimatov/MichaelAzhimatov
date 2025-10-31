import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, Alert, Pressable } from 'react-native';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';
import { BarcodeResult } from '../services/barcode.service';

interface ScannerViewProps {
  onBarcodeDetected: (barcode: BarcodeResult) => void;
  isActive: boolean;
}

export const ScannerView: React.FC<ScannerViewProps> = ({
  onBarcodeDetected,
  isActive,
}) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null);
  const device = useCameraDevice('back');

  useEffect(() => {
    requestPermission();
  }, []);

  const requestPermission = async () => {
    const permission = await Camera.requestCameraPermission();
    setHasPermission(permission === 'granted');

    if (permission === 'denied') {
      Alert.alert(
        'Camera Permission',
        'Camera permission is required for barcode scanning',
      );
    }
  };

  const codeScanner = useCodeScanner({
    codeTypes: [
      'qr',
      'ean-13',
      'ean-8',
      'upc-a',
      'upc-e',
      'code-128',
      'code-39',
      'code-93',
    ],
    onCodeScanned: codes => {
      if (!isActive || codes.length === 0) return;

      const code = codes[0];
      if (!code.value || code.value === lastScannedCode) return;

      // Prevent duplicate scans
      setLastScannedCode(code.value);
      setTimeout(() => setLastScannedCode(null), 2000);

      const barcode: BarcodeResult = {
        value: code.value,
        format: code.type as any,
        timestamp: new Date(),
      };

      onBarcodeDetected(barcode);
    },
  });

  if (!hasPermission) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>Camera permission required</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </Pressable>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>No camera device found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isActive}
        codeScanner={codeScanner}
      />

      {/* Scanning overlay */}
      <View style={styles.overlay}>
        <View style={styles.scanFrame} />
        <Text style={styles.instructionText}>
          {isActive ? 'Point camera at barcode' : 'Scanner paused'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#00ff00',
    backgroundColor: 'transparent',
  },
  instructionText: {
    marginTop: 20,
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  permissionText: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
