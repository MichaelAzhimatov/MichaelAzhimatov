import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  SafeAreaView,
  Alert,
} from 'react-native';
import DocumentPicker from 'react-native-document-picker';
import RNFS from 'react-native-fs';
import importExportService from '../services/import-export.service';
import sessionService from '../services/session.service';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const handleStartInventory = async () => {
    try {
      await sessionService.startSession();
      navigation.navigate('Scanning');
    } catch (error) {
      Alert.alert('Error', 'Failed to start session');
    }
  };

  const handleViewPastSessions = () => {
    navigation.navigate('PastSessions');
  };

  const handleImportInventory = async () => {
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.csv, DocumentPicker.types.plainText],
      });

      if (result && result[0]) {
        const fileContent = await RNFS.readFile(result[0].uri, 'utf8');

        let rows;
        if (result[0].name?.endsWith('.json')) {
          rows = importExportService.parseJSON(fileContent);
        } else {
          rows = importExportService.parseCSV(fileContent);
        }

        const stats = await importExportService.importItems(rows, 'merge');

        Alert.alert(
          'Import Complete',
          `Imported: ${stats.imported}\nUpdated: ${stats.updated}\nSkipped: ${stats.skipped}`,
        );
      }
    } catch (error: any) {
      if (DocumentPicker.isCancel(error)) {
        return;
      }
      Alert.alert('Import Error', error.message || 'Failed to import file');
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const template = importExportService.generateCSVTemplate();
      const path = `${RNFS.DownloadDirectoryPath}/inventory_template.csv`;

      await RNFS.writeFile(path, template, 'utf8');

      Alert.alert(
        'Template Downloaded',
        `Saved to: ${path}`,
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to download template');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Inventory Scanner</Text>
        <Text style={styles.subtitle}>Voice + Barcode Inventory Management</Text>

        <View style={styles.buttonContainer}>
          <Pressable
            style={[styles.button, styles.primaryButton]}
            onPress={handleStartInventory}
          >
            <Text style={styles.buttonIcon}>📦</Text>
            <Text style={styles.primaryButtonText}>Start Inventory Session</Text>
          </Pressable>

          <Pressable
            style={[styles.button, styles.secondaryButton]}
            onPress={handleViewPastSessions}
          >
            <Text style={styles.buttonIcon}>📋</Text>
            <Text style={styles.secondaryButtonText}>Past Inventory Sessions</Text>
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            style={[styles.button, styles.secondaryButton]}
            onPress={handleImportInventory}
          >
            <Text style={styles.buttonIcon}>📤</Text>
            <Text style={styles.secondaryButtonText}>Import Inventory List</Text>
          </Pressable>

          <Pressable
            style={[styles.button, styles.outlineButton]}
            onPress={handleDownloadTemplate}
          >
            <Text style={styles.buttonIcon}>📄</Text>
            <Text style={styles.outlineButtonText}>Download CSV Template</Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Scan barcodes and use voice commands to update inventory
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000',
    textAlign: 'center',
    marginTop: 40,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 40,
  },
  buttonContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  buttonIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '600',
  },
  outlineButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 20,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});
