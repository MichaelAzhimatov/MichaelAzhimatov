import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  SafeAreaView,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { v4 as uuidv4 } from 'uuid';
import { ScannerView } from '../components/ScannerView';
import { VoiceInput } from '../components/VoiceInput';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { BarcodeResult } from '../services/barcode.service';
import { VoiceResult } from '../services/voice.service';
import itemService from '../services/item.service';
import sessionService from '../services/session.service';
import { parseVoiceInput } from '../utils/voiceParser';
import { Item } from '../models/Item';
import { PendingScan, ScanEntry } from '../models/ScanEntry';

interface ScanningScreenProps {
  navigation: any;
}

export const ScanningScreen: React.FC<ScanningScreenProps> = ({ navigation }) => {
  const [sessionActive, setSessionActive] = useState(false);
  const [scannerActive, setScannerActive] = useState(true);
  const [pendingScan, setPendingScan] = useState<PendingScan | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editedQuantity, setEditedQuantity] = useState('');
  const [sessionStats, setSessionStats] = useState({ scans: 0, quantity: 0 });

  useEffect(() => {
    initializeSession();
  }, []);

  const initializeSession = async () => {
    const currentSession = sessionService.getCurrentSession();
    if (currentSession && currentSession.status === 'active') {
      setSessionActive(true);
      updateSessionStats();
    } else {
      await sessionService.startSession();
      setSessionActive(true);
    }
  };

  const updateSessionStats = () => {
    const session = sessionService.getCurrentSession();
    if (session) {
      setSessionStats({
        scans: session.totalItemsScanned,
        quantity: session.totalQuantityChange,
      });
    }
  };

  const handleBarcodeDetected = async (barcode: BarcodeResult) => {
    if (!sessionActive) return;

    // Pause scanner while processing
    setScannerActive(false);

    try {
      const item = await itemService.getItemByBarcode(barcode.value);

      if (item) {
        // Item found, wait for voice input
        setPendingScan({
          item,
          barcode: barcode.value,
          voiceInput: '',
          parsedQuantity: 0,
          timestamp: new Date(),
        });
      } else {
        // Item not found, prompt to create
        Alert.alert(
          'Item Not Found',
          `Barcode: ${barcode.value}\n\nWould you like to create this item?`,
          [
            {
              text: 'Cancel',
              onPress: () => setScannerActive(true),
              style: 'cancel',
            },
            {
              text: 'Create',
              onPress: () => createNewItem(barcode.value),
            },
          ],
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to lookup item');
      setScannerActive(true);
    }
  };

  const createNewItem = async (barcode: string) => {
    // In a real app, show a form to enter item details
    // For now, create with basic info
    try {
      const newItem = await itemService.createItem({
        barcode,
        name: `Item ${barcode}`,
        description: 'Created during scanning',
        baseQuantity: 0,
        unit: 'units',
      });

      setPendingScan({
        item: newItem,
        barcode,
        voiceInput: '',
        parsedQuantity: 0,
        timestamp: new Date(),
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to create item');
      setScannerActive(true);
    }
  };

  const handleVoiceResult = (result: VoiceResult) => {
    const parsed = parseVoiceInput(result.text);

    if (pendingScan && pendingScan.item) {
      // Voice input after barcode scan
      const quantity = parsed.quantity || 1;

      setPendingScan({
        ...pendingScan,
        voiceInput: result.text,
        parsedQuantity: quantity,
      });

      setShowConfirmation(true);
    } else {
      // Voice input without barcode (item name lookup)
      if (parsed.itemName) {
        lookupItemByName(parsed.itemName, result.text, parsed.quantity || 1);
      } else if (parsed.quantity) {
        Alert.alert('Info', 'Please scan a barcode first');
        setScannerActive(true);
      }
    }
  };

  const lookupItemByName = async (itemName: string, voiceInput: string, quantity: number) => {
    try {
      const items = await itemService.searchItemsByName(itemName);

      if (items.length === 0) {
        Alert.alert('Not Found', `No items found matching "${itemName}"`);
        setScannerActive(true);
        return;
      }

      if (items.length === 1) {
        setPendingScan({
          item: items[0],
          voiceInput,
          parsedQuantity: quantity,
          timestamp: new Date(),
        });
        setShowConfirmation(true);
      } else {
        // Multiple matches - show selection dialog
        // For now, use first match
        setPendingScan({
          item: items[0],
          voiceInput,
          parsedQuantity: quantity,
          timestamp: new Date(),
        });
        setShowConfirmation(true);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to search for item');
      setScannerActive(true);
    }
  };

  const handleConfirm = async () => {
    if (!pendingScan || !pendingScan.item) return;

    const quantity = editMode
      ? parseInt(editedQuantity) || pendingScan.parsedQuantity
      : pendingScan.parsedQuantity;

    try {
      const entry: ScanEntry = {
        id: uuidv4(),
        timestamp: pendingScan.timestamp,
        item: pendingScan.item,
        quantityChange: quantity,
        voiceInput: pendingScan.voiceInput,
        parsedQuantity: quantity,
        confirmed: true,
        scanMethod: pendingScan.barcode ? 'barcode' : 'voice',
      };

      await sessionService.addEntry(entry);
      await itemService.updateItemQuantity(pendingScan.item.id, quantity);

      setShowConfirmation(false);
      setEditMode(false);
      setPendingScan(null);
      setScannerActive(true);
      updateSessionStats();
    } catch (error) {
      Alert.alert('Error', 'Failed to save entry');
    }
  };

  const handleEdit = () => {
    setEditMode(true);
    setEditedQuantity(pendingScan?.parsedQuantity.toString() || '');
  };

  const handleCancel = () => {
    setShowConfirmation(false);
    setEditMode(false);
    setPendingScan(null);
    setScannerActive(true);
  };

  const handleEndSession = () => {
    Alert.alert(
      'End Session',
      'Are you sure you want to end this inventory session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Session',
          onPress: async () => {
            await sessionService.endSession();
            navigation.goBack();
          },
          style: 'destructive',
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Inventory Session</Text>
          <View style={styles.stats}>
            <Text style={styles.statsText}>Scans: {sessionStats.scans}</Text>
            <Text style={styles.statsText}>Total: {sessionStats.quantity}</Text>
          </View>
          <Pressable style={styles.endButton} onPress={handleEndSession}>
            <Text style={styles.endButtonText}>End Session</Text>
          </Pressable>
        </View>

        {/* Scanner View */}
        <View style={styles.scannerContainer}>
          <ScannerView
            onBarcodeDetected={handleBarcodeDetected}
            isActive={scannerActive}
          />
        </View>

        {/* Voice Input */}
        <View style={styles.voiceContainer}>
          <VoiceInput
            onVoiceResult={handleVoiceResult}
            isActive={!showConfirmation}
            autoStart={pendingScan !== null && !showConfirmation}
          />
        </View>

        {/* Confirmation Dialog */}
        {pendingScan && (
          editMode ? (
            <View style={styles.editContainer}>
              <Text style={styles.editLabel}>Edit Quantity:</Text>
              <TextInput
                style={styles.editInput}
                value={editedQuantity}
                onChangeText={setEditedQuantity}
                keyboardType="numeric"
                autoFocus
              />
              <View style={styles.editButtons}>
                <Pressable style={styles.editCancelButton} onPress={handleCancel}>
                  <Text style={styles.editCancelText}>Cancel</Text>
                </Pressable>
                <Pressable style={styles.editConfirmButton} onPress={handleConfirm}>
                  <Text style={styles.editConfirmText}>Confirm</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <ConfirmationDialog
              visible={showConfirmation}
              item={pendingScan.item}
              quantity={pendingScan.parsedQuantity}
              voiceInput={pendingScan.voiceInput || 'Manual entry'}
              onConfirm={handleConfirm}
              onEdit={handleEdit}
              onCancel={handleCancel}
            />
          )
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statsText: {
    fontSize: 14,
    color: '#666',
  },
  endButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  endButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  scannerContainer: {
    flex: 2,
  },
  voiceContainer: {
    backgroundColor: '#fff',
    paddingVertical: 20,
  },
  editContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  editLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  editInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    marginBottom: 16,
  },
  editButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  editCancelButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  editConfirmButton: {
    flex: 1,
    backgroundColor: '#34C759',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  editCancelText: {
    fontSize: 16,
    fontWeight: '600',
  },
  editConfirmText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
