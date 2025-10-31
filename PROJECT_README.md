# Inventory Scanner App

A mobile inventory management application that combines **barcode scanning** and **voice recognition** for efficient, hands-free inventory tracking.

## Features

### Core Functionality
- 📷 **Barcode Scanning** - Camera-based scanning with support for multiple formats (QR, UPC, EAN, Code-128, etc.)
- 🎤 **Voice Recognition** - Smart voice input for quantity entry
- ✅ **Confirmation Workflow** - Visual confirmation before committing changes
- 📊 **Session Management** - Track inventory changes in dedicated sessions
- 💾 **Persistent Sessions** - Resume in-progress sessions across app restarts
- 📋 **Past Sessions View** - Access and manage historical inventory sessions

### Advanced Features
- 📤 **Import Inventory** - Upload existing inventory lists (CSV/JSON)
- 📥 **Export Sessions** - Download session data as CSV or JSON
- 🔍 **Smart Voice Parsing** - Extract quantities and item names from natural speech
- 📦 **Preloaded Items** - Start with sample inventory items
- ➕ **Dynamic Item Creation** - Add new items on-the-fly during scanning

## Workflow

```
1. Scan Barcode → Camera detects barcode
2. Item Identified → System looks up item from database
3. Voice Input → User says quantity (e.g., "twenty three")
4. Smart Parsing → Extract quantity: 23
5. Confirmation → Display: "Apple Juice 1L: +23 units"
6. Accept/Edit/Cancel → User confirms or adjusts
7. Update Inventory → Quantity added to session
8. Ready for Next → Scanner reactivates
```

## Tech Stack

- **Framework**: React Native 0.73
- **Language**: TypeScript
- **Navigation**: React Navigation
- **Barcode Scanning**: react-native-vision-camera
- **Voice Recognition**: @react-native-voice/voice
- **Storage**: AsyncStorage
- **UI Components**: React Native Paper

## Prerequisites

Before you begin, ensure you have:

- **Node.js** 18+ and npm 9+
- **React Native CLI** installed globally
- **Android Studio** (for Android) or **Xcode** (for iOS)
- Physical device or emulator with camera support

### Platform-Specific Requirements

#### Android
- Android SDK Platform 33 or higher
- Android Build Tools
- JDK 11 or higher

#### iOS
- macOS with Xcode 14+
- CocoaPods installed
- iOS 13.0+ deployment target

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd MichaelAzhimatov
```

### 2. Install Dependencies

```bash
npm install
```

### 3. iOS Setup (macOS only)

```bash
cd ios
pod install
cd ..
```

### 4. Permissions Setup

#### Android (android/app/src/main/AndroidManifest.xml)

Add permissions:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
```

#### iOS (ios/InventoryScanner/Info.plist)

Add usage descriptions:

```xml
<key>NSCameraUsageDescription</key>
<string>Camera is required for barcode scanning</string>
<key>NSMicrophoneUsageDescription</key>
<string>Microphone is required for voice input</string>
<key>NSSpeechRecognitionUsageDescription</key>
<string>Speech recognition is required for quantity input</string>
```

## Running the App

### Start Metro Bundler

```bash
npm start
```

### Run on Android

```bash
npm run android
```

Or:

```bash
npx react-native run-android
```

### Run on iOS

```bash
npm run ios
```

Or:

```bash
npx react-native run-ios
```

## Usage Guide

### Starting an Inventory Session

1. **Launch App** → Opens home screen
2. **Tap "Start Inventory Session"** → Begins new session
3. **Camera activates** → Point at barcode

### Scanning Items

**Method 1: Barcode + Voice**
1. Point camera at barcode
2. Wait for beep (detection)
3. Say quantity: "twenty three"
4. Confirm or edit quantity
5. Accept to update inventory

**Method 2: Voice Only** (no barcode)
1. Tap microphone button
2. Say item name and quantity: "apple juice, five"
3. System searches for matching item
4. Confirm selection

### Importing Existing Inventory

1. **Prepare CSV/JSON File**
   - CSV format: `barcode,name,description,quantity,unit,category`
   - JSON format: Array of item objects

2. **Download Template** (optional)
   - Tap "Download CSV Template"
   - Opens template with sample data

3. **Import File**
   - Tap "Import Inventory List"
   - Select your CSV/JSON file
   - Review import summary

### Managing Sessions

**During Session:**
- View scan count and total quantity in header
- Tap "End Session" to finish

**Past Sessions:**
- Tap "Past Inventory Sessions" from home
- Tap session to expand details
- Export as CSV or JSON
- Download to device storage

### Ending a Session

1. Tap "End Session" button
2. Confirm action
3. Session saved to history
4. Returns to home screen

## File Structure

```
inventory-scanner/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ScannerView.tsx
│   │   ├── VoiceInput.tsx
│   │   ├── ItemCard.tsx
│   │   ├── ConfirmationDialog.tsx
│   │   └── SessionSummary.tsx
│   ├── screens/            # Main app screens
│   │   ├── HomeScreen.tsx
│   │   ├── ScanningScreen.tsx
│   │   └── PastSessionsScreen.tsx
│   ├── services/           # Business logic
│   │   ├── barcode.service.ts
│   │   ├── voice.service.ts
│   │   ├── item.service.ts
│   │   ├── session.service.ts
│   │   └── import-export.service.ts
│   ├── models/             # TypeScript interfaces
│   │   ├── Item.ts
│   │   ├── Session.ts
│   │   └── ScanEntry.ts
│   └── utils/              # Helper functions
│       ├── voiceParser.ts
│       └── storage.ts
├── App.tsx                 # Main app component
├── package.json
└── tsconfig.json
```

## Data Models

### Item
```typescript
interface Item {
  id: string;
  barcode: string;
  name: string;
  description?: string;
  baseQuantity: number;
  currentQuantity: number;
  unit: string;
  category?: string;
  isCustom: boolean;
}
```

### Session
```typescript
interface Session {
  id: string;
  startTime: Date;
  endTime?: Date;
  entries: ScanEntry[];
  status: 'active' | 'completed' | 'exported';
  totalItemsScanned: number;
  totalQuantityChange: number;
}
```

## Voice Commands Examples

The app uses smart natural language processing to extract quantities:

| Voice Input | Parsed Quantity |
|------------|----------------|
| "twenty three" | 23 |
| "forty-two boxes" | 42 |
| "one hundred" | 100 |
| "5" | 5 |
| "two point five" | 2.5 |

## Import/Export Formats

### CSV Template
```csv
barcode,name,description,quantity,unit,category
012345678901,"Apple Juice 1L","Fresh apple juice",50,units,Beverages
012345678902,"Coca-Cola 330ml","Coca-Cola classic",100,units,Beverages
```

### JSON Template
```json
[
  {
    "barcode": "012345678901",
    "name": "Apple Juice 1L",
    "description": "Fresh apple juice",
    "quantity": 50,
    "unit": "units",
    "category": "Beverages"
  }
]
```

## Troubleshooting

### Camera Not Working
- Check permissions in device settings
- Ensure camera is not being used by another app
- Restart the app

### Voice Recognition Not Working
- Check microphone permissions
- Ensure internet connection (required for voice recognition)
- Try speaking more clearly or slowly

### Barcode Not Scanning
- Ensure adequate lighting
- Hold camera steady
- Try different angles
- Clean camera lens

### Build Errors

**Android:**
```bash
cd android
./gradlew clean
cd ..
npm run android
```

**iOS:**
```bash
cd ios
pod deintegrate
pod install
cd ..
npm run ios
```

## Testing on Device

### Android
1. Enable Developer Mode on device
2. Enable USB Debugging
3. Connect via USB
4. Run `adb devices` to verify connection
5. Run `npm run android`

### iOS
1. Connect iPhone/iPad via USB
2. Open Xcode
3. Select your device
4. Trust developer certificate on device
5. Run `npm run ios`

## Performance Tips

- Use physical devices for best performance (camera + voice)
- Ensure good lighting for barcode scanning
- Speak clearly for voice recognition
- Close background apps
- Keep inventory list under 10,000 items for optimal performance

## Known Limitations

- Voice recognition requires internet connection
- Camera scanning works best with well-lit environments
- Very long inventory lists (>10,000 items) may impact search performance

## Future Enhancements

- [ ] Offline voice recognition
- [ ] Multi-user sessions
- [ ] Cloud sync
- [ ] Analytics dashboard
- [ ] Label printing
- [ ] ERP integration
- [ ] Photo capture for new items
- [ ] Advanced search and filtering

## License

MIT License - See LICENSE file for details

## Support

For issues, questions, or contributions, please open an issue on GitHub.

---

**Built with React Native + TypeScript**

Happy Scanning! 📦🎤
