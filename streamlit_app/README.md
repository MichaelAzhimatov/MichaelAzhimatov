# 📦 Inventory Scanner - Streamlit App

A web-based inventory management system with **barcode scanning** and **voice recognition** - built with Streamlit!

## ✨ Features

- 📷 **Barcode Scanning** - Webcam-based scanning or manual entry
- 🎤 **Voice Input** - Speak quantities naturally ("twenty three", "forty-two")
- 📊 **Session Management** - Track inventory changes per session
- 📤 **Import/Export** - Upload and download CSV/JSON files
- 💾 **SQLite Database** - Persistent data storage
- 📋 **Past Sessions** - View and export historical data

## 🚀 Quick Start

### Step 1: Install Python

Make sure you have **Python 3.8+** installed:
```bash
python --version
```

If not installed, download from: https://www.python.org/downloads/

### Step 2: Clone/Download Code

```bash
# If using git
git clone <your-repo-url>
cd MichaelAzhimatov/streamlit_app

# Or download and extract the ZIP file
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

**Note**: On some systems, you might need additional setup for PyAudio (see Troubleshooting below)

### Step 4: Run the App

```bash
streamlit run app.py
```

**That's it!** Your browser will automatically open to `http://localhost:8501`

## 📖 How to Use

### Starting a Session

1. Click **"📷 Start Session"** in the sidebar
2. Click **"▶️ Start Session"** button
3. You're ready to scan!

### Scanning Items

**Method 1: Manual Barcode Entry**
1. Type or scan barcode in the input field
2. Click "🔍 Lookup"
3. Enter quantity
4. Click "✅ Confirm"

**Method 2: Webcam Scanner** (requires webcam)
1. Check "📸 Use Webcam Scanner"
2. Point webcam at barcode
3. Automatic detection!

**Method 3: Voice Input** 🎤
1. Scan barcode first (to select item)
2. Go to "🎤 Voice Input" tab
3. Click "🎤 Start Listening"
4. Say quantity: "twenty three"
5. Confirm!

### Importing Existing Inventory

1. Go to **"📤 Import/Export"** in sidebar
2. Download CSV/JSON template (optional)
3. Upload your file
4. Click "Import Items"
5. Done!

### Viewing Past Sessions

1. Go to **"📋 Past Sessions"**
2. Expand any session to view details
3. Export as CSV or JSON

## 📁 File Structure

```
streamlit_app/
├── app.py                  # Main application
├── requirements.txt        # Python dependencies
├── inventory.db           # SQLite database (auto-created)
├── modules/
│   ├── __init__.py
│   ├── database.py        # Database operations
│   ├── barcode_scanner.py # Barcode scanning
│   ├── voice_input.py     # Voice recognition
│   ├── session_manager.py # Session management
│   └── utils.py           # Voice parsing utilities
└── README.md              # This file
```

## 🎤 Voice Commands

The app understands natural speech:

| You Say | App Hears |
|---------|-----------|
| "twenty three" | 23 |
| "forty-two" | 42 |
| "one hundred" | 100 |
| "five" | 5 |
| "ten boxes" | 10 |

## 📤 Import/Export Formats

### CSV Format
```csv
barcode,name,description,quantity,unit,category
012345678901,"Apple Juice 1L","Fresh apple juice",50,units,Beverages
012345678902,"Coca-Cola 330ml","Coca-Cola classic",100,units,Beverages
```

### JSON Format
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

## 🔧 Troubleshooting

### Issue: PyAudio Installation Fails

**On Windows:**
```bash
pip install pipwin
pipwin install pyaudio
```

**On macOS:**
```bash
brew install portaudio
pip install pyaudio
```

**On Linux (Ubuntu/Debian):**
```bash
sudo apt-get install portaudio19-dev python3-pyaudio
pip install pyaudio
```

### Issue: Webcam Not Working

1. Make sure browser has camera permission
2. Close other apps using camera
3. Try refreshing the page
4. Check if camera works in other apps

### Issue: Voice Recognition Not Working

1. Check microphone permissions
2. Make sure internet is connected (Google Speech API requires internet)
3. Speak clearly and slowly
4. Check if microphone works in other apps

### Issue: "Module not found" Error

```bash
# Make sure you're in the correct directory
cd streamlit_app

# Reinstall dependencies
pip install -r requirements.txt
```

### Issue: Database Locked

```bash
# Close the app and delete the database
rm inventory.db

# Restart the app (it will create a new database)
streamlit run app.py
```

## 🎯 Tips for Best Results

### Barcode Scanning
- Ensure good lighting
- Hold barcode steady and flat
- Camera should be 6-12 inches away
- Clean camera lens

### Voice Recognition
- Speak clearly at normal pace
- Minimize background noise
- Say numbers naturally ("twenty three" not "two three")
- Wait for "Listening..." message before speaking

## 🖥️ System Requirements

- **Python**: 3.8 or higher
- **RAM**: 2GB minimum (4GB recommended)
- **Internet**: Required for voice recognition
- **Camera**: Optional (for webcam scanning)
- **Microphone**: Optional (for voice input)

## 📊 Sample Data

The app comes with 5 sample items:
- Apple Juice 1L (Barcode: 012345678901)
- Coca-Cola 330ml (Barcode: 012345678902)
- Milk 2L (Barcode: 012345678903)
- Bread Loaf (Barcode: 012345678904)
- Bananas (Barcode: 012345678905)

You can use these to test the app!

## 🔄 Updating the App

```bash
# Pull latest changes
git pull

# Update dependencies
pip install -r requirements.txt --upgrade

# Restart the app
streamlit run app.py
```

## 🗑️ Reset Everything

To start fresh:

1. Go to **"⚙️ Settings"**
2. Click **"🗑️ Clear All Data"**
3. Check the confirmation box
4. Data cleared! (Sample items will be re-added)

## 📝 Development

### Running Tests

```bash
# Test voice parser
python modules/utils.py
```

### Adding Custom Items Programmatically

```python
from modules.database import Database

db = Database()
db.add_or_update_item(
    barcode="123456789",
    name="My Product",
    description="Description",
    quantity=100,
    unit="units",
    category="Category"
)
```

## 🆘 Getting Help

Having issues? Here are some things to check:

1. **Python version**: `python --version` (should be 3.8+)
2. **Streamlit version**: `streamlit --version`
3. **All dependencies installed**: `pip list`
4. **Current directory**: `pwd` or `cd` (should be in streamlit_app/)
5. **Database exists**: `ls -la` (should see inventory.db after first run)

## 🎉 Success Checklist

When you run `streamlit run app.py`, you should see:

✅ Browser opens automatically
✅ "Inventory Scanner" title appears
✅ Sidebar shows navigation menu
✅ Home page shows "5 Total Items"
✅ Can navigate between pages

If you see all of these - **you're all set!** 🚀

## 📄 License

MIT License - Free to use and modify!

---

**Built with Streamlit** ❤️

Happy Scanning! 📦🎤
