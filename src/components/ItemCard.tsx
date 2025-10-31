import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Item } from '../models/Item';

interface ItemCardProps {
  item: Item;
  quantityChange?: number;
  showQuantityChange?: boolean;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  quantityChange = 0,
  showQuantityChange = false,
}) => {
  const newQuantity = item.currentQuantity + quantityChange;
  const changeText = quantityChange > 0 ? `+${quantityChange}` : quantityChange.toString();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.name}>{item.name}</Text>
        {item.category && (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
        )}
      </View>

      {item.description && (
        <Text style={styles.description}>{item.description}</Text>
      )}

      <View style={styles.infoRow}>
        <Text style={styles.label}>Barcode:</Text>
        <Text style={styles.value}>{item.barcode}</Text>
      </View>

      <View style={styles.quantityContainer}>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Current:</Text>
          <Text style={styles.value}>
            {item.currentQuantity} {item.unit}
          </Text>
        </View>

        {showQuantityChange && quantityChange !== 0 && (
          <>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Change:</Text>
              <Text style={[
                styles.value,
                styles.changeValue,
                quantityChange > 0 ? styles.positive : styles.negative,
              ]}>
                {changeText} {item.unit}
              </Text>
            </View>

            <View style={styles.separator} />

            <View style={styles.infoRow}>
              <Text style={styles.labelBold}>New Total:</Text>
              <Text style={styles.valueBold}>
                {newQuantity} {item.unit}
              </Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    flex: 1,
  },
  categoryBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  categoryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: '#666',
  },
  value: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  labelBold: {
    fontSize: 16,
    color: '#000',
    fontWeight: '700',
  },
  valueBold: {
    fontSize: 16,
    color: '#000',
    fontWeight: '700',
  },
  quantityContainer: {
    marginTop: 8,
  },
  changeValue: {
    fontWeight: '700',
  },
  positive: {
    color: '#34C759',
  },
  negative: {
    color: '#FF3B30',
  },
  separator: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 8,
  },
});
