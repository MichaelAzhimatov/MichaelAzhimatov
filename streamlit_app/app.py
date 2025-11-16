"""
Inventory Scanner - Streamlit App
Main application file
"""

import streamlit as st
import pandas as pd
from datetime import datetime
import json
import os

# Import custom modules
from modules.database import Database
from modules.barcode_scanner import BarcodeScanner
from modules.voice_input import VoiceInput
from modules.session_manager import SessionManager
from modules.utils import parse_voice_quantity

# Initialize database
db = Database()

# Page configuration
st.set_page_config(
    page_title="Inventory Scanner",
    page_icon="📦",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Initialize session state
if 'current_session' not in st.session_state:
    st.session_state.current_session = None
if 'pending_scan' not in st.session_state:
    st.session_state.pending_scan = None
if 'session_manager' not in st.session_state:
    st.session_state.session_manager = SessionManager(db)

# Sidebar navigation
st.sidebar.title("📦 Inventory Scanner")
page = st.sidebar.radio(
    "Navigation",
    ["🏠 Home", "📷 Start Session", "📋 Past Sessions", "📤 Import/Export", "⚙️ Settings"]
)

# ==================== HOME PAGE ====================
if page == "🏠 Home":
    st.title("📦 Inventory Scanner")
    st.markdown("### Voice + Barcode Inventory Management")

    col1, col2, col3 = st.columns(3)

    with col1:
        st.metric("Total Items", db.get_item_count())

    with col2:
        st.metric("Total Sessions", db.get_session_count())

    with col3:
        if st.session_state.current_session:
            st.metric("Current Session", "Active ✅")
        else:
            st.metric("Current Session", "None")

    st.divider()

    st.markdown("### Quick Start")

    col1, col2 = st.columns(2)

    with col1:
        st.markdown("#### 📷 Start Scanning")
        st.markdown("""
        1. Click **'Start Session'** in sidebar
        2. Enable your webcam
        3. Scan barcodes or use voice input
        4. Confirm quantities
        5. End session when done
        """)

    with col2:
        st.markdown("#### 📤 Import Inventory")
        st.markdown("""
        1. Go to **'Import/Export'**
        2. Upload CSV or JSON file
        3. Review imported items
        4. Start scanning!
        """)

    st.divider()

    # Recent items
    st.markdown("### 📦 Recent Items")
    items = db.get_all_items(limit=5)
    if items:
        df = pd.DataFrame(items)
        st.dataframe(df[['barcode', 'name', 'current_quantity', 'unit']], use_container_width=True)
    else:
        st.info("No items in inventory. Import some items to get started!")

# ==================== START SESSION PAGE ====================
elif page == "📷 Start Session":
    st.title("📷 Inventory Session")

    # Session controls
    col1, col2, col3 = st.columns([2, 1, 1])

    with col1:
        if st.session_state.current_session:
            session = st.session_state.session_manager.get_session(st.session_state.current_session)
            st.success(f"✅ Session Active - {session['total_scans']} scans | Total: {session['total_quantity']}")
        else:
            st.info("No active session")

    with col2:
        if not st.session_state.current_session:
            if st.button("▶️ Start Session", type="primary"):
                session_id = st.session_state.session_manager.start_session()
                st.session_state.current_session = session_id
                st.rerun()

    with col3:
        if st.session_state.current_session:
            if st.button("⏹️ End Session", type="secondary"):
                st.session_state.session_manager.end_session(st.session_state.current_session)
                st.session_state.current_session = None
                st.session_state.pending_scan = None
                st.success("Session ended!")
                st.rerun()

    st.divider()

    if st.session_state.current_session:
        # Tabs for different input methods
        tab1, tab2, tab3 = st.tabs(["📷 Barcode Scanner", "🎤 Voice Input", "⌨️ Manual Entry"])

        with tab1:
            st.markdown("### Barcode Scanner")

            # Barcode input
            col1, col2 = st.columns([3, 1])
            with col1:
                barcode_input = st.text_input(
                    "Scan or enter barcode:",
                    key="barcode_input",
                    placeholder="Point scanner here or type barcode..."
                )

            with col2:
                scan_btn = st.button("🔍 Lookup", type="primary")

            if barcode_input and (scan_btn or barcode_input != st.session_state.get('last_barcode', '')):
                st.session_state.last_barcode = barcode_input

                # Lookup item
                item = db.get_item_by_barcode(barcode_input)

                if item:
                    st.session_state.pending_scan = item
                else:
                    st.warning(f"⚠️ Item not found: {barcode_input}")
                    if st.button("➕ Create New Item"):
                        st.session_state.creating_item = barcode_input

            # Webcam scanner (optional)
            st.markdown("---")
            use_webcam = st.checkbox("📸 Use Webcam Scanner", value=False)

            if use_webcam:
                st.info("Point your webcam at a barcode. Detection will happen automatically.")
                scanner = BarcodeScanner()
                detected_barcode = scanner.scan_from_webcam()

                if detected_barcode:
                    st.success(f"✅ Detected: {detected_barcode}")
                    item = db.get_item_by_barcode(detected_barcode)
                    if item:
                        st.session_state.pending_scan = item

        with tab2:
            st.markdown("### 🎤 Voice Input")
            st.info("Click the button below and speak the quantity or item name")

            voice = VoiceInput()

            if st.button("🎤 Start Listening", type="primary"):
                with st.spinner("Listening..."):
                    text = voice.listen()

                    if text:
                        st.success(f"Heard: '{text}'")

                        # Parse voice input
                        result = parse_voice_quantity(text)

                        if result['quantity']:
                            st.info(f"Parsed quantity: {result['quantity']}")

                            if st.session_state.pending_scan:
                                # Add quantity to pending scan
                                st.session_state.pending_quantity = result['quantity']
                            else:
                                st.warning("No item selected. Scan a barcode first or say item name.")

                        elif result['item_name']:
                            # Search for item by name
                            items = db.search_items(result['item_name'])
                            if items:
                                st.session_state.pending_scan = items[0]
                                st.success(f"Found: {items[0]['name']}")
                            else:
                                st.warning(f"No items found matching: {result['item_name']}")

        with tab3:
            st.markdown("### ⌨️ Manual Entry")

            items = db.get_all_items()
            if items:
                item_options = {f"{item['barcode']} - {item['name']}": item for item in items}
                selected = st.selectbox("Select Item:", list(item_options.keys()))

                if selected:
                    st.session_state.pending_scan = item_options[selected]
            else:
                st.warning("No items in database. Import some items first!")

        # ==================== CONFIRMATION PANEL ====================
        if st.session_state.pending_scan:
            st.divider()
            st.markdown("### ✅ Confirm Entry")

            item = st.session_state.pending_scan

            col1, col2 = st.columns([2, 1])

            with col1:
                st.markdown(f"**Item:** {item['name']}")
                st.markdown(f"**Barcode:** {item['barcode']}")
                st.markdown(f"**Current Quantity:** {item['current_quantity']} {item['unit']}")

            with col2:
                quantity = st.number_input(
                    "Quantity Change:",
                    value=st.session_state.get('pending_quantity', 1),
                    min_value=-1000,
                    max_value=1000,
                    step=1
                )

            # Preview
            new_quantity = item['current_quantity'] + quantity
            st.info(f"New quantity will be: **{new_quantity} {item['unit']}** ({'+' if quantity > 0 else ''}{quantity})")

            # Action buttons
            col1, col2, col3 = st.columns(3)

            with col1:
                if st.button("✅ Confirm", type="primary", use_container_width=True):
                    # Add to session
                    st.session_state.session_manager.add_entry(
                        st.session_state.current_session,
                        item['id'],
                        quantity,
                        f"Added {quantity} units"
                    )

                    # Update item quantity
                    db.update_item_quantity(item['id'], quantity)

                    st.success(f"✅ Added {quantity} {item['unit']} to {item['name']}")

                    # Clear pending
                    st.session_state.pending_scan = None
                    st.session_state.pending_quantity = None
                    st.rerun()

            with col2:
                if st.button("❌ Cancel", use_container_width=True):
                    st.session_state.pending_scan = None
                    st.session_state.pending_quantity = None
                    st.rerun()

            with col3:
                if st.button("🔄 Reset Qty", use_container_width=True):
                    st.session_state.pending_quantity = 1
                    st.rerun()

    else:
        st.warning("⚠️ Please start a session first")

# ==================== PAST SESSIONS PAGE ====================
elif page == "📋 Past Sessions":
    st.title("📋 Past Sessions")

    sessions = db.get_all_sessions()

    if sessions:
        for session in sessions:
            with st.expander(
                f"📅 {session['start_time']} - {session['total_scans']} scans | {session['total_quantity']} items"
            ):
                col1, col2, col3 = st.columns(3)

                with col1:
                    st.metric("Total Scans", session['total_scans'])
                with col2:
                    st.metric("Total Quantity", session['total_quantity'])
                with col3:
                    duration = "Active" if not session['end_time'] else "Completed"
                    st.metric("Status", duration)

                # Get session entries
                entries = db.get_session_entries(session['id'])

                if entries:
                    df = pd.DataFrame(entries)
                    st.dataframe(df, use_container_width=True)

                    # Export buttons
                    col1, col2 = st.columns(2)

                    with col1:
                        csv = df.to_csv(index=False)
                        st.download_button(
                            "📥 Download CSV",
                            csv,
                            f"session_{session['id']}.csv",
                            "text/csv"
                        )

                    with col2:
                        json_data = df.to_json(orient='records', indent=2)
                        st.download_button(
                            "📥 Download JSON",
                            json_data,
                            f"session_{session['id']}.json",
                            "application/json"
                        )
    else:
        st.info("No past sessions found. Start a session to begin tracking!")

# ==================== IMPORT/EXPORT PAGE ====================
elif page == "📤 Import/Export":
    st.title("📤 Import/Export")

    tab1, tab2 = st.tabs(["📤 Import Items", "📥 Export Items"])

    with tab1:
        st.markdown("### Import Inventory Items")

        # File upload
        uploaded_file = st.file_uploader(
            "Upload CSV or JSON file",
            type=['csv', 'json'],
            help="Upload your inventory list"
        )

        if uploaded_file:
            try:
                if uploaded_file.name.endswith('.csv'):
                    df = pd.read_csv(uploaded_file)
                else:
                    df = pd.read_json(uploaded_file)

                st.success(f"✅ Loaded {len(df)} items")
                st.dataframe(df, use_container_width=True)

                if st.button("Import Items", type="primary"):
                    imported = 0
                    for _, row in df.iterrows():
                        db.add_or_update_item(
                            barcode=str(row.get('barcode', '')),
                            name=str(row.get('name', '')),
                            description=str(row.get('description', '')),
                            quantity=int(row.get('quantity', 0)),
                            unit=str(row.get('unit', 'units')),
                            category=str(row.get('category', ''))
                        )
                        imported += 1

                    st.success(f"✅ Imported {imported} items!")
                    st.rerun()

            except Exception as e:
                st.error(f"Error loading file: {str(e)}")

        # Download template
        st.markdown("---")
        st.markdown("### 📄 Download Template")

        template_data = {
            'barcode': ['012345678901', '012345678902', '012345678903'],
            'name': ['Apple Juice 1L', 'Coca-Cola 330ml', 'Milk 2L'],
            'description': ['Fresh apple juice', 'Coca-Cola classic', 'Fresh whole milk'],
            'quantity': [50, 100, 30],
            'unit': ['units', 'units', 'units'],
            'category': ['Beverages', 'Beverages', 'Dairy']
        }

        template_df = pd.DataFrame(template_data)

        col1, col2 = st.columns(2)
        with col1:
            csv_template = template_df.to_csv(index=False)
            st.download_button(
                "📥 Download CSV Template",
                csv_template,
                "inventory_template.csv",
                "text/csv"
            )

        with col2:
            json_template = template_df.to_json(orient='records', indent=2)
            st.download_button(
                "📥 Download JSON Template",
                json_template,
                "inventory_template.json",
                "application/json"
            )

    with tab2:
        st.markdown("### Export Current Inventory")

        items = db.get_all_items()

        if items:
            df = pd.DataFrame(items)

            st.dataframe(df, use_container_width=True)

            col1, col2 = st.columns(2)

            with col1:
                csv = df.to_csv(index=False)
                st.download_button(
                    "📥 Export as CSV",
                    csv,
                    "inventory_export.csv",
                    "text/csv",
                    use_container_width=True
                )

            with col2:
                json_data = df.to_json(orient='records', indent=2)
                st.download_button(
                    "📥 Export as JSON",
                    json_data,
                    "inventory_export.json",
                    "application/json",
                    use_container_width=True
                )
        else:
            st.info("No items to export")

# ==================== SETTINGS PAGE ====================
elif page == "⚙️ Settings":
    st.title("⚙️ Settings")

    st.markdown("### Database Management")

    col1, col2 = st.columns(2)

    with col1:
        st.metric("Total Items", db.get_item_count())
        st.metric("Total Sessions", db.get_session_count())

    with col2:
        if st.button("🗑️ Clear All Data", type="secondary"):
            if st.checkbox("I understand this will delete everything"):
                db.clear_all_data()
                st.success("All data cleared!")
                st.rerun()

    st.markdown("---")
    st.markdown("### About")
    st.info("""
    **Inventory Scanner v1.0**

    A voice + barcode inventory management system built with Streamlit.

    Features:
    - 📷 Barcode scanning (webcam + manual)
    - 🎤 Voice input for quantities
    - 📊 Session-based tracking
    - 📤 Import/Export CSV & JSON
    - 💾 SQLite database
    """)

# Footer
st.sidebar.markdown("---")
st.sidebar.markdown("📦 **Inventory Scanner v1.0**")
st.sidebar.markdown("Built with Streamlit")
