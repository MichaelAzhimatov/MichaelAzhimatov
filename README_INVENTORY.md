# 📦 Inventory Tracker Pro

A powerful, unified inventory management application combining simple search-based counting with advanced voice input and UPC scanning capabilities.

## 🌟 Features

### Combined from Both Original Apps:

**From HTML/JS Inventory Tracker:**
- ✅ Simple, intuitive search interface
- ✅ Real-time statistics dashboard
- ✅ Quick quantity entry
- ✅ CSV/TXT file upload
- ✅ Export functionality
- ✅ Clean, responsive UI

**From Streamlit Advanced Inventory:**
- ✅ Voice input (speech-to-text)
- ✅ UPC/barcode scanning
- ✅ Advanced text parsing (fractions, "four point three")
- ✅ Brand alias correction ("bullet" → "bulleit")
- ✅ Fuzzy matching with n-grams
- ✅ Multi-page navigation
- ✅ History/snapshot tracking
- ✅ Par levels & ordering suggestions
- ✅ Category/vendor organization

### New Unified Features:
- 🎯 **Dashboard** - Overview with real-time stats
- 🔍 **Quick Count** - Search and count items rapidly
- 🎤 **Voice & UPC** - Speak or scan to add inventory
- 📊 **Manage Inventory** - Full data editor with multiple views
- 📂 **Upload Data** - Import CSV/Excel files
- 📅 **History** - Track snapshots over time

---

## 🚀 Quick Start

### Option 1: Local Installation (Recommended for Development)

#### Prerequisites:
- Python 3.8 or higher
- pip package manager

#### Steps:

1. **Clone or download this repository**
   ```bash
   cd /path/to/your/folder
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**
   ```bash
   streamlit run inventory_app.py
   ```

4. **Open your browser**
   - The app will automatically open at `http://localhost:8501`
   - If not, manually navigate to that URL

---

### Option 2: Streamlit Cloud Deployment (FREE)

**Best for:** Production use, sharing with team, accessible from anywhere

#### Steps:

1. **Push code to GitHub**
   ```bash
   git add .
   git commit -m "Add inventory tracker app"
   git push origin main
   ```

2. **Deploy to Streamlit Cloud**
   - Go to [share.streamlit.io](https://share.streamlit.io)
   - Sign in with GitHub
   - Click "New app"
   - Select your repository and branch
   - Set main file: `inventory_app.py`
   - Click "Deploy"

3. **Access your app**
   - Get a public URL like: `https://yourapp.streamlit.app`
   - Share with your team!

**Pros:**
- ✅ Free tier available
- ✅ Automatic updates when you push to GitHub
- ✅ HTTPS security
- ✅ No server management

---

### Option 3: Docker Deployment

**Best for:** Self-hosted production environments

#### Create Dockerfile:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY inventory_app.py .

EXPOSE 8501

CMD ["streamlit", "run", "inventory_app.py", "--server.address", "0.0.0.0"]
```

#### Build and run:

```bash
docker build -t inventory-tracker .
docker run -p 8501:8501 inventory-tracker
```

---

### Option 4: Cloud Platforms

#### **Heroku**
```bash
# Create Procfile
echo "web: streamlit run inventory_app.py --server.port $PORT" > Procfile

# Deploy
heroku create your-app-name
git push heroku main
```

#### **Railway.app**
- Connect GitHub repository
- Railway auto-detects Streamlit apps
- One-click deploy

#### **Render.com**
- Connect repository
- Select "Web Service"
- Build command: `pip install -r requirements.txt`
- Start command: `streamlit run inventory_app.py --server.port $PORT --server.address 0.0.0.0`

---

## 📖 Usage Guide

### 1. Getting Started

**First Time Setup:**
1. Launch the app
2. Go to **Dashboard**
3. Click "Load Default Inventory" or "Upload Custom Data"

### 2. Quick Count Mode

**Best for:** Fast counting during inventory sessions

1. Click **Quick Count** in sidebar
2. Type item name in search box
3. Click **Select** on the item
4. Enter quantity to add
5. Click **Save**

**Example:**
- Search: "grey goose"
- Select: Grey Goose 1L
- Add: 3 bottles
- Save ✓

### 3. Voice Input Mode

**Best for:** Hands-free counting

1. Click **Voice & UPC** in sidebar
2. Go to "Voice Input" tab
3. Click 🎙️ microphone button
4. Say: "Grey Goose five bottles"
5. Click **Parse & Add**
6. Confirm the match
7. Click **Confirm & Add**

**Supported formats:**
- "Grey Goose five bottles"
- "Titos three point five"
- "Jameson two and a half"
- "Patron one quarter bottle"

### 4. UPC Scanning

**Best for:** Barcode-based tracking

1. Click **Voice & UPC** in sidebar
2. Go to "UPC Scan" tab
3. Scan or type UPC code
4. Click **Scan**
5. Enter quantity
6. Click **Add**

### 5. Managing Inventory

**View and edit your full inventory:**

1. Click **Manage Inventory**
2. Choose view mode:
   - All Items
   - By Category
   - By Vendor
   - Items Needing Reorder
3. Edit data directly in the table
4. Click **Save Changes**

**Actions:**
- **Reset Current Counts** - Set all to zero for new session
- **Load Default Inventory** - Restore sample data
- **Export CSV** - Download current data
- **Save Snapshot** - Save to history

### 6. Uploading Data

**Import your own inventory:**

1. Click **Upload Data**
2. Download CSV or Excel template
3. Fill in your items:
   - category
   - item
   - size
   - measuring_unit
   - par (reorder level)
   - vendor
   - upc
4. Upload the file
5. Preview and click **Import**

### 7. History & Snapshots

**Track inventory over time:**

1. Click **History**
2. View saved snapshots
3. Select a snapshot to view
4. Export specific snapshots as needed

**Use case:**
- Compare weekly counts
- Track consumption trends
- Audit trail

---

## 🎯 Advanced Features

### Text Parsing Intelligence

The app understands:
- **Numbers:** "5", "3.5", "10"
- **Words:** "five", "three", "ten"
- **Fractions:** "half", "quarter", "three quarters"
- **Decimals:** "four point three" → 4.3
- **Mixed:** "two and a half" → 2.5
- **Symbols:** "¾", "½", "¼"

### Brand Alias Correction

Automatically fixes common misspellings:
- "bullet" → "bulleit"
- "gray goose" → "grey goose"
- "titos" → "tito's"
- "jamison" → "jameson"
- "hennessey" → "hennessy"
- "jw black" → "johnnie walker black"

### Fuzzy Matching

Smart matching finds items even with:
- Typos
- Partial names
- Different word order
- Missing words

---

## 🔧 Configuration

### Customize Default Inventory

Edit `load_default_inventory()` function in `inventory_app.py`:

```python
def load_default_inventory() -> pd.DataFrame:
    default_items = [
        {"category": "YOUR_CATEGORY", "item": "Your Item", "size": "750ml", ...},
        # Add your items here
    ]
    return pd.DataFrame(default_items)
```

### Add More Brand Aliases

Edit the `ALIASES` dictionary:

```python
ALIASES = {
    "your_typo": "correct_brand",
    # Add more aliases
}
```

---

## 📊 Data Structure

### Required Columns:

| Column | Description | Example |
|--------|-------------|---------|
| `category` | Product category | "VODKA", "WHISKEY" |
| `item` | Product name | "Grey Goose" |
| `size` | Bottle/package size | "750ml", "1L" |
| `measuring_unit` | Unit type | "bottle", "case" |
| `qty_current` | Current count | 5.0 |
| `qty_previous` | Previous inventory | 3.0 |
| `par` | Reorder level | 8 |
| `vendor` | Supplier info | "Empire Merchants" |
| `upc` | Barcode | "080480280045" |

---

## 🐛 Troubleshooting

### Voice Input Not Working

**Issue:** "Voice input not available" message

**Solution:**
```bash
pip install streamlit-mic-recorder
```

**Note:** Voice input requires HTTPS in production (works locally on localhost)

### Fuzzy Matching Not Optimal

**Issue:** Items not matching correctly

**Solution:** Install rapidfuzz for better matching:
```bash
pip install rapidfuzz
```

### File Upload Errors

**Issue:** "Error reading file"

**Solutions:**
- Ensure file is CSV or Excel format
- Check column names match template
- Verify no special characters in data
- Try exporting as CSV from Excel

### Port Already in Use

**Issue:** "Address already in use"

**Solution:**
```bash
# Use a different port
streamlit run inventory_app.py --server.port 8502
```

---

## 🎨 Customization

### Change Theme

Create `.streamlit/config.toml`:

```toml
[theme]
primaryColor = "#FF4B4B"
backgroundColor = "#FFFFFF"
secondaryBackgroundColor = "#F0F2F6"
textColor = "#262730"
font = "sans serif"
```

### Modify UI Layout

Edit `inventory_app.py` and adjust:
- Column widths in `st.columns([...])`
- Number of items displayed
- Card layouts
- Statistics displays

---

## 📱 Mobile Usage

The app is responsive and works on mobile devices:
- Use landscape mode for better experience
- Voice input works great on mobile
- UPC scanning can use camera (if enabled)

---

## 🔐 Security Notes

### For Production Deployment:

1. **Don't commit sensitive data**
   - Add data files to `.gitignore`
   - Use environment variables for credentials

2. **Enable authentication** (Streamlit Cloud)
   - Use email allowlist
   - Enable Google OAuth
   - Restrict to organization

3. **Regular backups**
   - Export snapshots regularly
   - Store in secure location

---

## 🤝 Contributing

Want to improve the app? Here's how:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

## 📝 License

This project is open source. Feel free to use, modify, and distribute.

---

## 🆘 Support

### Issues?

1. Check this README
2. Review troubleshooting section
3. Check Streamlit docs: [docs.streamlit.io](https://docs.streamlit.io)

### Need Help?

- Open an issue on GitHub
- Contact: myktybek.azhimatov@gmail.com

---

## 🎉 Quick Reference

### Essential Commands

```bash
# Install
pip install -r requirements.txt

# Run locally
streamlit run inventory_app.py

# Run on specific port
streamlit run inventory_app.py --server.port 8502

# Run with custom config
streamlit run inventory_app.py --server.headless true
```

### Keyboard Shortcuts

- `Ctrl/Cmd + R` - Rerun app
- `Ctrl/Cmd + Shift + R` - Clear cache and rerun
- `/` - Focus search

---

## 🚀 Best Deployment Option Recommendations

### 1. **For Personal Use / Testing**
→ **Local Installation** (`streamlit run`)
- Pros: Instant, no setup, free
- Cons: Only accessible on your computer

### 2. **For Team Use / Production**
→ **Streamlit Cloud** (FREE tier available)
- Pros: Public URL, auto-updates, HTTPS, easy sharing
- Cons: Limited to public repos (unless paid)

### 3. **For Large Scale / Enterprise**
→ **Docker on Cloud VM** (AWS, Google Cloud, Azure)
- Pros: Full control, scalable, private
- Cons: Requires DevOps knowledge, costs $$

### 4. **Quick & Easy Cloud**
→ **Railway.app or Render.com**
- Pros: One-click deploy, free tier, easy
- Cons: May have cold starts on free tier

---

## 🎯 Recommended: Streamlit Cloud (FREE)

**Why Streamlit Cloud is the best choice for most users:**

1. ✅ **Free tier available** - Perfect for small teams
2. ✅ **No server management** - Just push code and go
3. ✅ **Automatic deployments** - Updates when you push to GitHub
4. ✅ **Custom domain support** - Use your own URL
5. ✅ **Built-in authentication** - Restrict access easily
6. ✅ **HTTPS by default** - Secure connections
7. ✅ **Easy monitoring** - See app usage and logs

**Setup time:** ~5 minutes

---

## 📚 Next Steps

1. ✅ Install and run locally first
2. ✅ Customize with your inventory data
3. ✅ Test all features
4. ✅ Deploy to Streamlit Cloud
5. ✅ Share with your team!

---

**Made with ❤️ for efficient inventory management**
