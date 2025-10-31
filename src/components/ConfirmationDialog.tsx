import React from 'react';
import { StyleSheet, View, Text, Pressable, Modal } from 'react-native';
import { Item } from '../models/Item';
import { ItemCard } from './ItemCard';

interface ConfirmationDialogProps {
  visible: boolean;
  item: Item | null;
  quantity: number;
  voiceInput: string;
  onConfirm: () => void;
  onEdit: () => void;
  onCancel: () => void;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  visible,
  item,
  quantity,
  voiceInput,
  onConfirm,
  onEdit,
  onCancel,
}) => {
  if (!item) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Confirm Entry</Text>

          <View style={styles.voiceInputContainer}>
            <Text style={styles.voiceLabel}>Voice Input:</Text>
            <Text style={styles.voiceText}>"{voiceInput}"</Text>
          </View>

          <ItemCard
            item={item}
            quantityChange={quantity}
            showQuantityChange
          />

          <View style={styles.buttonContainer}>
            <Pressable
              style={[styles.button, styles.cancelButton]}
              onPress={onCancel}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>

            <Pressable
              style={[styles.button, styles.editButton]}
              onPress={onEdit}
            >
              <Text style={styles.editButtonText}>Edit</Text>
            </Pressable>

            <Pressable
              style={[styles.button, styles.confirmButton]}
              onPress={onConfirm}
            >
              <Text style={styles.confirmButtonText}>✓ Confirm</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
    textAlign: 'center',
  },
  voiceInputContainer: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  voiceLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  voiceText: {
    fontSize: 16,
    color: '#000',
    fontStyle: 'italic',
  },
  buttonContainer: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  editButton: {
    backgroundColor: '#FF9500',
  },
  confirmButton: {
    backgroundColor: '#34C759',
  },
  cancelButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
