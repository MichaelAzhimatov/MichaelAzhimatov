import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, Pressable, Animated } from 'react-native';
import voiceService, { VoiceResult } from '../services/voice.service';

interface VoiceInputProps {
  onVoiceResult: (result: VoiceResult) => void;
  onError?: (error: string) => void;
  autoStart?: boolean;
  isActive: boolean;
}

export const VoiceInput: React.FC<VoiceInputProps> = ({
  onVoiceResult,
  onError,
  autoStart = false,
  isActive,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const pulseAnim = new Animated.Value(1);

  useEffect(() => {
    const unsubscribe = voiceService.subscribe(handleVoiceResult);
    const unsubscribeError = voiceService.subscribeToErrors(handleError);

    return () => {
      unsubscribe();
      unsubscribeError();
      voiceService.stopListening();
    };
  }, []);

  useEffect(() => {
    if (autoStart && isActive) {
      startListening();
    }
  }, [autoStart, isActive]);

  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isListening]);

  const handleVoiceResult = (result: VoiceResult) => {
    setTranscript(result.text);
    setIsListening(false);
    onVoiceResult(result);
  };

  const handleError = (error: string) => {
    setIsListening(false);
    if (onError) {
      onError(error);
    }
  };

  const startListening = async () => {
    try {
      setTranscript('');
      setIsListening(true);
      await voiceService.startListening();
    } catch (error) {
      setIsListening(false);
      handleError('Failed to start voice recognition');
    }
  };

  const stopListening = async () => {
    try {
      await voiceService.stopListening();
      setIsListening(false);
    } catch (error) {
      handleError('Failed to stop voice recognition');
    }
  };

  return (
    <View style={styles.container}>
      <Pressable
        style={[styles.micButton, !isActive && styles.disabled]}
        onPress={isListening ? stopListening : startListening}
        disabled={!isActive}
      >
        <Animated.View
          style={[
            styles.micIcon,
            { transform: [{ scale: pulseAnim }] },
            isListening && styles.listening,
          ]}
        >
          <Text style={styles.micText}>🎤</Text>
        </Animated.View>
      </Pressable>

      {transcript && (
        <View style={styles.transcriptContainer}>
          <Text style={styles.transcriptLabel}>Heard:</Text>
          <Text style={styles.transcriptText}>{transcript}</Text>
        </View>
      )}

      {isListening && (
        <Text style={styles.listeningText}>Listening...</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
  },
  micButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  disabled: {
    backgroundColor: '#ccc',
    opacity: 0.5,
  },
  micIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listening: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  micText: {
    fontSize: 32,
  },
  transcriptContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    minWidth: 200,
  },
  transcriptLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  transcriptText: {
    fontSize: 16,
    color: '#000',
    fontWeight: '600',
  },
  listeningText: {
    marginTop: 12,
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
});
