import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Pressable,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import RNFS from 'react-native-fs';
import { Session } from '../models/Session';
import sessionService from '../services/session.service';
import { SessionSummary } from '../components/SessionSummary';

interface PastSessionsScreenProps {
  navigation: any;
}

export const PastSessionsScreen: React.FC<PastSessionsScreenProps> = ({ navigation }) => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadSessions();
    }, [])
  );

  const loadSessions = async () => {
    try {
      const pastSessions = await sessionService.getPastSessions();
      setSessions(pastSessions.sort((a, b) =>
        b.startTime.getTime() - a.startTime.getTime()
      ));
    } catch (error) {
      Alert.alert('Error', 'Failed to load sessions');
    }
  };

  const handleSessionPress = (session: Session) => {
    setSelectedSession(selectedSession?.id === session.id ? null : session);
  };

  const handleExportCSV = async (session: Session) => {
    try {
      const csv = sessionService.exportSessionAsCSV(session);
      const fileName = `session_${session.id}_${Date.now()}.csv`;
      const path = `${RNFS.DownloadDirectoryPath}/${fileName}`;

      await RNFS.writeFile(path, csv, 'utf8');

      Alert.alert(
        'Export Successful',
        `Session exported to:\n${path}`,
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to export session');
    }
  };

  const handleExportJSON = async (session: Session) => {
    try {
      const json = sessionService.exportSessionAsJSON(session);
      const fileName = `session_${session.id}_${Date.now()}.json`;
      const path = `${RNFS.DownloadDirectoryPath}/${fileName}`;

      await RNFS.writeFile(path, json, 'utf8');

      Alert.alert(
        'Export Successful',
        `Session exported to:\n${path}`,
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to export session');
    }
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (session: Session): string => {
    if (!session.endTime) return 'In Progress';

    const durationMs = session.endTime.getTime() - session.startTime.getTime();
    const seconds = Math.floor(durationMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const renderSessionItem = ({ item }: { item: Session }) => {
    const isExpanded = selectedSession?.id === item.id;

    return (
      <View style={styles.sessionCard}>
        <Pressable
          style={styles.sessionHeader}
          onPress={() => handleSessionPress(item)}
        >
          <View style={styles.sessionInfo}>
            <Text style={styles.sessionDate}>{formatDate(item.startTime)}</Text>
            <Text style={styles.sessionDuration}>{formatDuration(item)}</Text>
          </View>

          <View style={styles.sessionStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{item.totalItemsScanned}</Text>
              <Text style={styles.statLabel}>Scans</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{item.totalQuantityChange}</Text>
              <Text style={styles.statLabel}>Items</Text>
            </View>
          </View>

          <Text style={styles.expandIcon}>{isExpanded ? '▼' : '▶'}</Text>
        </Pressable>

        {isExpanded && (
          <View style={styles.expandedContent}>
            <SessionSummary summary={sessionService.getSessionSummary(item)} />

            <View style={styles.actionButtons}>
              <Pressable
                style={[styles.actionButton, styles.csvButton]}
                onPress={() => handleExportCSV(item)}
              >
                <Text style={styles.actionButtonText}>Export CSV</Text>
              </Pressable>

              <Pressable
                style={[styles.actionButton, styles.jsonButton]}
                onPress={() => handleExportJSON(item)}
              >
                <Text style={styles.actionButtonText}>Export JSON</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={styles.emptyTitle}>No Past Sessions</Text>
      <Text style={styles.emptyText}>
        Complete an inventory session to see it here
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>Past Inventory Sessions</Text>
      </View>

      <FlatList
        data={sessions}
        renderItem={renderSessionItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    fontSize: 16,
    color: '#007AFF',
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
  },
  listContent: {
    padding: 16,
  },
  sessionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  sessionDuration: {
    fontSize: 14,
    color: '#666',
  },
  sessionStats: {
    flexDirection: 'row',
    gap: 16,
    marginRight: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  expandIcon: {
    fontSize: 16,
    color: '#666',
  },
  expandedContent: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  csvButton: {
    backgroundColor: '#34C759',
  },
  jsonButton: {
    backgroundColor: '#007AFF',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});
