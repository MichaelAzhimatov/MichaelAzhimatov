import React from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import { SessionSummary as SessionSummaryType } from '../models/Session';

interface SessionSummaryProps {
  summary: SessionSummaryType;
}

export const SessionSummary: React.FC<SessionSummaryProps> = ({ summary }) => {
  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Session Summary</Text>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary.totalScans}</Text>
          <Text style={styles.statLabel}>Total Scans</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary.uniqueItems}</Text>
          <Text style={styles.statLabel}>Unique Items</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary.totalQuantity}</Text>
          <Text style={styles.statLabel}>Total Quantity</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>{formatDuration(summary.duration)}</Text>
          <Text style={styles.statLabel}>Duration</Text>
        </View>
      </View>

      <View style={styles.breakdownContainer}>
        <Text style={styles.sectionTitle}>Items Breakdown</Text>

        {summary.itemBreakdown.map((item, index) => (
          <View key={item.itemId} style={styles.breakdownItem}>
            <View style={styles.breakdownHeader}>
              <Text style={styles.breakdownIndex}>{index + 1}.</Text>
              <Text style={styles.breakdownName}>{item.itemName}</Text>
            </View>
            <Text style={styles.breakdownQuantity}>
              {item.totalQuantity > 0 ? '+' : ''}
              {item.totalQuantity}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
    padding: 20,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  breakdownContainer: {
    margin: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
  },
  breakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  breakdownIndex: {
    fontSize: 16,
    color: '#666',
    marginRight: 8,
    fontWeight: '600',
  },
  breakdownName: {
    fontSize: 16,
    color: '#000',
    flex: 1,
  },
  breakdownQuantity: {
    fontSize: 18,
    fontWeight: '700',
    color: '#34C759',
  },
});
