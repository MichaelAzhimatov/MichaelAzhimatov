import Voice, {
  SpeechResultsEvent,
  SpeechErrorEvent,
} from '@react-native-voice/voice';

export interface VoiceResult {
  text: string;
  confidence?: number;
}

export interface VoiceServiceConfig {
  language: string;
  maxAlternatives: number;
  continuous: boolean;
}

/**
 * Voice Recognition Service
 * Handles voice input and speech-to-text conversion
 */
class VoiceService {
  private isListening = false;
  private listeners: Array<(result: VoiceResult) => void> = [];
  private errorListeners: Array<(error: string) => void> = [];
  private config: VoiceServiceConfig = {
    language: 'en-US',
    maxAlternatives: 1,
    continuous: false,
  };

  constructor() {
    this.initialize();
  }

  /**
   * Initialize voice recognition
   */
  private initialize(): void {
    Voice.onSpeechResults = this.onSpeechResults.bind(this);
    Voice.onSpeechError = this.onSpeechError.bind(this);
    Voice.onSpeechEnd = this.onSpeechEnd.bind(this);
  }

  /**
   * Configure voice recognition
   */
  configure(config: Partial<VoiceServiceConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Start listening for voice input
   */
  async startListening(): Promise<void> {
    try {
      if (this.isListening) {
        await this.stopListening();
      }

      await Voice.start(this.config.language);
      this.isListening = true;
    } catch (error) {
      console.error('Error starting voice recognition:', error);
      this.handleError('Failed to start voice recognition');
    }
  }

  /**
   * Stop listening
   */
  async stopListening(): Promise<void> {
    try {
      await Voice.stop();
      this.isListening = false;
    } catch (error) {
      console.error('Error stopping voice recognition:', error);
    }
  }

  /**
   * Cancel voice recognition
   */
  async cancel(): Promise<void> {
    try {
      await Voice.cancel();
      this.isListening = false;
    } catch (error) {
      console.error('Error canceling voice recognition:', error);
    }
  }

  /**
   * Destroy voice recognition
   */
  async destroy(): Promise<void> {
    try {
      await Voice.destroy();
      this.isListening = false;
      this.listeners = [];
      this.errorListeners = [];
    } catch (error) {
      console.error('Error destroying voice recognition:', error);
    }
  }

  /**
   * Check if voice recognition is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      return await Voice.isAvailable();
    } catch (error) {
      console.error('Error checking voice availability:', error);
      return false;
    }
  }

  /**
   * Handle speech results
   */
  private onSpeechResults(event: SpeechResultsEvent): void {
    if (event.value && event.value.length > 0) {
      const text = event.value[0];
      const result: VoiceResult = {
        text,
        confidence: 1.0,
      };

      this.listeners.forEach(listener => listener(result));
    }
  }

  /**
   * Handle speech error
   */
  private onSpeechError(event: SpeechErrorEvent): void {
    const errorMessage = event.error?.message || 'Unknown voice recognition error';
    this.handleError(errorMessage);
  }

  /**
   * Handle speech end
   */
  private onSpeechEnd(): void {
    this.isListening = false;
  }

  /**
   * Handle errors
   */
  private handleError(message: string): void {
    this.errorListeners.forEach(listener => listener(message));
  }

  /**
   * Subscribe to voice results
   */
  subscribe(callback: (result: VoiceResult) => void): () => void {
    this.listeners.push(callback);

    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  /**
   * Subscribe to errors
   */
  subscribeToErrors(callback: (error: string) => void): () => void {
    this.errorListeners.push(callback);

    return () => {
      this.errorListeners = this.errorListeners.filter(l => l !== callback);
    };
  }

  /**
   * Get listening status
   */
  getIsListening(): boolean {
    return this.isListening;
  }

  /**
   * Clear all listeners
   */
  clearListeners(): void {
    this.listeners = [];
    this.errorListeners = [];
  }
}

export default new VoiceService();
