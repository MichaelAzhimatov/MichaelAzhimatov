"""
Barcode Scanner Module
Supports webcam-based scanning using OpenCV and pyzbar
"""

import cv2
from pyzbar import pyzbar
import streamlit as st
from typing import Optional

class BarcodeScanner:
    def __init__(self):
        self.camera = None

    def scan_from_webcam(self, duration: int = 3) -> Optional[str]:
        """
        Scan barcode from webcam
        Args:
            duration: How long to scan (seconds)
        Returns:
            Detected barcode string or None
        """
        st.info("📸 Starting webcam... Point camera at barcode")

        # Create a placeholder for the video stream
        frame_placeholder = st.empty()
        stop_button = st.button("⏹️ Stop Scanning")

        # Open webcam
        cap = cv2.VideoCapture(0)

        if not cap.isOpened():
            st.error("❌ Could not open webcam")
            return None

        detected_barcode = None
        frame_count = 0
        max_frames = duration * 30  # Assuming 30 FPS

        while frame_count < max_frames and not stop_button:
            ret, frame = cap.read()

            if not ret:
                st.error("❌ Failed to capture frame")
                break

            # Detect barcodes
            barcodes = pyzbar.decode(frame)

            for barcode in barcodes:
                # Extract barcode data
                barcode_data = barcode.data.decode('utf-8')
                barcode_type = barcode.type

                # Draw rectangle around barcode
                (x, y, w, h) = barcode.rect
                cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 255, 0), 2)

                # Put text
                text = f"{barcode_type}: {barcode_data}"
                cv2.putText(frame, text, (x, y - 10),
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)

                detected_barcode = barcode_data
                break

            # Convert BGR to RGB for display
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

            # Display frame
            frame_placeholder.image(frame_rgb, channels="RGB", use_column_width=True)

            if detected_barcode:
                break

            frame_count += 1

        # Release camera
        cap.release()
        frame_placeholder.empty()

        return detected_barcode

    def scan_from_image(self, image_bytes) -> Optional[str]:
        """
        Scan barcode from uploaded image
        Args:
            image_bytes: Image file bytes
        Returns:
            Detected barcode string or None
        """
        import numpy as np
        from PIL import Image
        import io

        # Convert bytes to image
        image = Image.open(io.BytesIO(image_bytes))
        image_np = np.array(image)

        # Convert to grayscale
        if len(image_np.shape) == 3:
            gray = cv2.cvtColor(image_np, cv2.COLOR_RGB2GRAY)
        else:
            gray = image_np

        # Detect barcodes
        barcodes = pyzbar.decode(gray)

        if barcodes:
            return barcodes[0].data.decode('utf-8')

        return None

    @staticmethod
    def validate_barcode(barcode: str) -> bool:
        """
        Validate barcode format
        Args:
            barcode: Barcode string to validate
        Returns:
            True if valid, False otherwise
        """
        if not barcode or len(barcode) < 3:
            return False

        # Check if alphanumeric
        return barcode.replace('-', '').replace('_', '').isalnum()
