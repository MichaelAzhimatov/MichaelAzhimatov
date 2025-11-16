"""
Voice Input Module
Handles speech recognition for quantity input
"""

import speech_recognition as sr
from typing import Optional
import streamlit as st

class VoiceInput:
    def __init__(self):
        self.recognizer = sr.Recognizer()

    def listen(self, timeout: int = 5, phrase_time_limit: int = 3) -> Optional[str]:
        """
        Listen for voice input and convert to text
        Args:
            timeout: How long to wait for speech to start (seconds)
            phrase_time_limit: Maximum time for the phrase (seconds)
        Returns:
            Recognized text or None
        """
        try:
            with sr.Microphone() as source:
                # Adjust for ambient noise
                st.info("🎤 Adjusting for ambient noise...")
                self.recognizer.adjust_for_ambient_noise(source, duration=1)

                st.success("🎤 Listening... Speak now!")

                # Listen for input
                audio = self.recognizer.listen(
                    source,
                    timeout=timeout,
                    phrase_time_limit=phrase_time_limit
                )

                st.info("🔄 Processing...")

                # Recognize using Google Speech Recognition
                text = self.recognizer.recognize_google(audio)

                return text.lower()

        except sr.WaitTimeoutError:
            st.warning("⏱️ No speech detected. Timeout.")
            return None

        except sr.UnknownValueError:
            st.warning("❌ Could not understand audio")
            return None

        except sr.RequestError as e:
            st.error(f"❌ Error with speech recognition service: {e}")
            return None

        except Exception as e:
            st.error(f"❌ Error: {str(e)}")
            return None

    def listen_with_alternatives(self, num_alternatives: int = 3) -> Optional[list]:
        """
        Listen and return multiple alternatives
        Args:
            num_alternatives: Number of alternative transcriptions
        Returns:
            List of alternative transcriptions or None
        """
        try:
            with sr.Microphone() as source:
                self.recognizer.adjust_for_ambient_noise(source, duration=1)

                st.info("🎤 Listening...")
                audio = self.recognizer.listen(source, timeout=5, phrase_time_limit=3)

                # Get alternatives
                results = self.recognizer.recognize_google(
                    audio,
                    show_all=True
                )

                if results and 'alternative' in results:
                    alternatives = [
                        alt['transcript'].lower()
                        for alt in results['alternative'][:num_alternatives]
                    ]
                    return alternatives

                return None

        except Exception as e:
            st.error(f"Error: {str(e)}")
            return None

    @staticmethod
    def test_microphone() -> bool:
        """
        Test if microphone is available
        Returns:
            True if microphone works, False otherwise
        """
        try:
            with sr.Microphone() as source:
                return True
        except:
            return False
