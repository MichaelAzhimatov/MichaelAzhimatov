# 🚀 Quick Start Guide - 5 Minutes to Running App

## Step 1: Install Dependencies (2 minutes)

```bash
pip install -r requirements.txt
```

## Step 2: Run the App (1 minute)

```bash
streamlit run inventory_app.py
```

## Step 3: Open in Browser (instant)

The app will automatically open at: **http://localhost:8501**

If it doesn't open automatically, paste that URL into your browser.

---

## Alternative: Use the Run Script

### Linux/Mac:
```bash
chmod +x run.sh
./run.sh
```

### Windows:
```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
streamlit run inventory_app.py
```

---

## First Time Setup in the App

1. Click **"Load Default Inventory"** on the Dashboard
2. Or go to **"Upload Data"** to import your own CSV/Excel

---

## Test the Features

### Quick Count:
1. Click "Quick Count" in sidebar
2. Search for "grey goose"
3. Click Select → Enter quantity → Save

### Voice Input:
1. Click "Voice & UPC"
2. Say: "Grey Goose five bottles"
3. Click "Parse & Add"
4. Confirm match

---

## Troubleshooting

### Port Already in Use?
```bash
streamlit run inventory_app.py --server.port 8502
```

### Missing Dependencies?
```bash
pip install streamlit pandas openpyxl xlsxwriter
```

### Optional Voice Input?
```bash
pip install streamlit-mic-recorder
```

### Better Matching?
```bash
pip install rapidfuzz
```

---

## Next: Deploy to Cloud (FREE)

See **README_INVENTORY.md** for:
- Streamlit Cloud deployment (recommended)
- Docker deployment
- Other cloud options

---

**That's it! You're ready to track inventory!** 📦
