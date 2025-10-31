# Inventory Scanner App - Architecture

## Overview
React Native mobile app for inventory management using barcode scanning and voice input.

## Technology Stack

### Core
- **React Native** (0.73+): Cross-platform mobile framework
- **TypeScript**: Type safety
- **Expo** (optional): Faster development cycle

### Key Dependencies
- **react-native-vision-camera**: Camera-based barcode scanning
- **react-native-camera-kit**: Alternative/fallback for barcode scanning
- **@react-native-voice/voice**: Voice recognition
- **@react-native-async-storage/async-storage**: Local data persistence
- **react-native-sqlite-storage**: Structured data storage (optional)

### UI Libraries
- **React Navigation**: Screen navigation
- **react-native-paper** or **NativeBase**: UI components
- **react-native-vector-icons**: Icons

## App Architecture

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
│   │   ├── SessionScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── services/           # Business logic
│   │   ├── barcode.service.ts
│   │   ├── voice.service.ts
│   │   ├── item.service.ts
│   │   └── session.service.ts
│   ├── store/              # State management
│   │   ├── inventory.store.ts
│   │   ├── session.store.ts
│   │   └── settings.store.ts
│   ├── models/             # TypeScript interfaces
│   │   ├── Item.ts
│   │   ├── Session.ts
│   │   └── ScanEntry.ts
│   ├── utils/              # Helper functions
│   │   ├── voiceParser.ts
│   │   └── storage.ts
│   └── data/               # Sample data
│       └── sampleItems.json
├── assets/
├── App.tsx
└── package.json
```

## Data Models

### Item
```typescript
interface Item {
  id: string;
  barcode: string;
  name: string;
  description?: string;
  baseQuantity: number;  // Starting inventory
  unit: string;          // 'units', 'boxes', 'kg', etc.
  category?: string;
  imageUrl?: string;
  createdAt: Date;
  isCustom: boolean;     // User-created vs preloaded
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
}
```

### ScanEntry
```typescript
interface ScanEntry {
  id: string;
  timestamp: Date;
  item: Item;
  quantityChange: number;
  voiceInput: string;
  confirmed: boolean;
}
```

## Core Workflows

### 1. Barcode Scan Flow
```
[User points camera at barcode]
  ↓
[Camera detects barcode → emit code]
  ↓
[Lookup item by barcode]
  ↓
  ├─ Found: Display item info
  ├─ Not Found: Prompt to create new item
  └─ Multiple matches: Show selection
  ↓
[Activate voice listening (3-second window)]
```

### 2. Voice Input Flow
```
[Scanner beep detected OR manual trigger]
  ↓
[Start voice recording]
  ↓
[User speaks: "twenty three" or "forty boxes"]
  ↓
[Voice-to-text conversion]
  ↓
[Parse quantity using NLP/regex]
  ↓
  ├─ Number detected: Use as quantity
  ├─ Item name detected (no scan): Lookup by name
  └─ Unclear: Prompt for clarification
  ↓
[Show confirmation screen]
```

### 3. Confirmation & Update Flow
```
[Display: "Apple Juice 1L: +23 units"]
  ↓
  ├─ [Confirm] → Add to session, update inventory
  ├─ [Edit] → Allow manual adjustment
  └─ [Cancel] → Discard entry
  ↓
[Update session totals]
  ↓
[Ready for next scan]
```

### 4. Session Management
```
[Start Session]
  ↓
[Multiple scans + voice entries]
  ↓
[Session Summary View]
  - Total items scanned
  - Total quantity changes
  - Session duration
  ↓
[End Session]
  ↓
  ├─ Export to CSV/JSON
  ├─ Commit to master inventory
  └─ Start new session (reset counters)
```

## State Management Strategy

### Context API + Hooks (Recommended for MVP)
```typescript
- InventoryContext: Master item list
- SessionContext: Current session data
- ScannerContext: Active scan state
- VoiceContext: Voice recognition state
```

### Alternative: Redux/Zustand (for complex apps)
- Better for large-scale inventory
- Time-travel debugging
- Middleware for logging

## Storage Strategy

### AsyncStorage (Simple)
- Store master item list
- Store session history
- Store app settings

### SQLite (Recommended)
- Better query performance
- Relational data (items, sessions, entries)
- Offline-first capability

## Scanner Support

### Camera-based Scanning
- Primary method for mobile
- Supports QR codes, UPC, EAN, Code128, etc.
- Real-time detection

### External Bluetooth Scanners
- Pair via Bluetooth
- Receive as keyboard input or via Bluetooth API
- Auto-trigger voice on scan complete

## Voice Recognition

### Web Speech API (via react-native-voice)
- Real-time speech-to-text
- Supports multiple languages
- Requires internet connection

### Offline Alternative
- Pre-trained model (TensorFlow Lite)
- Limited vocabulary (numbers, common items)
- Privacy-focused

## Smart Voice Parsing

### Number Extraction
```typescript
// "twenty three" → 23
// "forty-two boxes" → 42
// "one hundred" → 100
```

### Item Name Recognition (no barcode)
```typescript
// "apples" → Search item list for "apple"
// "coca cola" → Find matching items
```

### Quantity + Unit Detection
```typescript
// "five boxes" → quantity: 5, unit: 'boxes'
// "two point five kilograms" → 2.5 kg
```

## UI/UX Design Principles

1. **Hands-free First**: Minimize touching screen during scanning
2. **Clear Feedback**: Visual + audio confirmation on each scan
3. **Error Recovery**: Easy undo/edit without restarting
4. **Speed Optimized**: Scan → Voice → Confirm in <5 seconds
5. **Offline Capable**: Core functionality works without internet

## Security & Privacy

- Local storage only (no cloud sync initially)
- Optional export encryption
- Voice data not stored (only text result)
- User data remains on device

## Future Enhancements

- Multi-user sessions
- Cloud sync
- Analytics dashboard
- Label printing
- Integration with ERP systems
- Photo capture for new items
- Batch export to inventory systems
