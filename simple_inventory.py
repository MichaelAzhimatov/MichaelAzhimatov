"""
Simple Inventory Tracker - Streamlit Version
Direct conversion from HTML/JS to Python
"""

import streamlit as st
import pandas as pd
from datetime import datetime

# Page config
st.set_page_config(
    page_title="🔍 Inventory Tracker",
    page_icon="📦",
    layout="centered"
)

# Custom CSS to match the original design
st.markdown("""
<style>
    .main {
        background-color: #f5f5f7;
    }
    .stTextInput input {
        font-size: 18px;
        padding: 15px 20px;
        border-radius: 10px;
        border: 2px solid #d2d2d7;
    }
    .stTextInput input:focus {
        border-color: #0071e3;
    }
    h1 {
        color: #1d1d1f;
        font-size: 28px;
    }
    .stat-card {
        background: white;
        padding: 20px;
        border-radius: 12px;
        text-align: center;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .stat-number {
        font-size: 32px;
        font-weight: 700;
        color: #0071e3;
    }
    .stat-label {
        font-size: 14px;
        color: #86868b;
        margin-top: 5px;
    }
</style>
""", unsafe_allow_html=True)

# Initialize session state
if 'inventory' not in st.session_state:
    # Default inventory from HTML
    st.session_state.inventory = [
        {"name": "Absolut", "size": "1L", "category": "VODKA", "quantity": 0, "counted": False},
        {"name": "Belvedere", "size": "1L", "category": "VODKA", "quantity": 0, "counted": False},
        {"name": "Belvedere", "size": "1.75L", "category": "VODKA", "quantity": 0, "counted": False},
        {"name": "Grey Goose", "size": "1L", "category": "VODKA", "quantity": 0, "counted": False},
        {"name": "Grey Goose Mag", "size": "1.75L", "category": "VODKA", "quantity": 0, "counted": False},
        {"name": "Ketel One", "size": "1L", "category": "VODKA", "quantity": 0, "counted": False},
        {"name": "Stoli", "size": "1L", "category": "VODKA", "quantity": 0, "counted": False},
        {"name": "Stoli Raspberry", "size": "750ml", "category": "VODKA", "quantity": 0, "counted": False},
        {"name": "Stoli Vanilla", "size": "1L", "category": "VODKA", "quantity": 0, "counted": False},
        {"name": "Titos", "size": "1L", "category": "VODKA", "quantity": 0, "counted": False},
        {"name": "Casamigos Anejo", "size": "1L", "category": "TEQUILA", "quantity": 0, "counted": False},
        {"name": "Casamigos Blanco", "size": "1L", "category": "TEQUILA", "quantity": 0, "counted": False},
        {"name": "Casamigos Reposado", "size": "1L", "category": "TEQUILA", "quantity": 0, "counted": False},
        {"name": "Don Julio 1942", "size": "750ml", "category": "TEQUILA", "quantity": 0, "counted": False},
        {"name": "Don Julio Anejo", "size": "750ml", "category": "TEQUILA", "quantity": 0, "counted": False},
        {"name": "Don Julio Blanco", "size": "750ml", "category": "TEQUILA", "quantity": 0, "counted": False},
        {"name": "Don Julio Reposado", "size": "750ml", "category": "TEQUILA", "quantity": 0, "counted": False},
        {"name": "Patron Anejo", "size": "750ml", "category": "TEQUILA", "quantity": 0, "counted": False},
        {"name": "Patron Reposado", "size": "750ml", "category": "TEQUILA", "quantity": 0, "counted": False},
        {"name": "Patron Silver", "size": "750ml", "category": "TEQUILA", "quantity": 0, "counted": False},
        {"name": "Hendricks", "size": "1L", "category": "GIN", "quantity": 0, "counted": False},
        {"name": "Bombay Sapphire", "size": "1L", "category": "GIN", "quantity": 0, "counted": False},
        {"name": "Tanqueray", "size": "1L", "category": "GIN", "quantity": 0, "counted": False},
        {"name": "Bacardi Superior", "size": "1L", "category": "RUM", "quantity": 0, "counted": False},
        {"name": "Captain Morgan", "size": "1L", "category": "RUM", "quantity": 0, "counted": False},
        {"name": "Malibu Coconut Rum", "size": "1L", "category": "RUM", "quantity": 0, "counted": False},
        {"name": "Bulleit Bourbon", "size": "1L", "category": "WHISKEY", "quantity": 0, "counted": False},
        {"name": "Jack Daniels", "size": "1L", "category": "WHISKEY", "quantity": 0, "counted": False},
        {"name": "Jameson", "size": "1L", "category": "WHISKEY", "quantity": 0, "counted": False},
        {"name": "Maker's Mark", "size": "1L", "category": "WHISKEY", "quantity": 0, "counted": False},
        {"name": "Hennessy VS", "size": "1L", "category": "COGNAC", "quantity": 0, "counted": False},
        {"name": "Hennessy VSOP", "size": "1L", "category": "COGNAC", "quantity": 0, "counted": False},
        {"name": "JW Black", "size": "1L", "category": "SCOTCH", "quantity": 0, "counted": False},
        {"name": "JW Blue", "size": "750ml", "category": "SCOTCH", "quantity": 0, "counted": False},
        {"name": "Glenlivet 12", "size": "750ml", "category": "SCOTCH", "quantity": 0, "counted": False},
        {"name": "Moet & Chandon", "size": "750ml", "category": "CHAMPAGNE", "quantity": 0, "counted": False},
        {"name": "Veuve Clicquot", "size": "750ml", "category": "CHAMPAGNE", "quantity": 0, "counted": False},
        {"name": "Dom Perignon", "size": "750ml", "category": "CHAMPAGNE", "quantity": 0, "counted": False},
        {"name": "Corona", "size": "12oz", "category": "BEER", "quantity": 0, "counted": False},
        {"name": "Heineken", "size": "12oz", "category": "BEER", "quantity": 0, "counted": False},
        {"name": "Guinness", "size": "12oz", "category": "BEER", "quantity": 0, "counted": False},
    ]

if 'selected_item' not in st.session_state:
    st.session_state.selected_item = None

# Header
st.title("🔍 Inventory Tracker")

# File upload
uploaded_file = st.file_uploader("📂 Upload New List (CSV/TXT)", type=["csv", "txt"])
if uploaded_file:
    try:
        content = uploaded_file.read().decode('utf-8')
        lines = content.split('\n')
        new_inventory = []

        for line in lines:
            line = line.strip()
            if not line:
                continue

            parts = [p.strip() for p in line.split('\t') if p.strip()]
            if not parts:
                parts = [p.strip() for p in line.split('  ') if p.strip()]

            if len(parts) >= 2:
                name = parts[0]
                size = parts[1]
                category = parts[2] if len(parts) > 2 else "GENERAL"

                new_inventory.append({
                    "name": name,
                    "size": size,
                    "category": category,
                    "quantity": 0,
                    "counted": False
                })

        if new_inventory:
            st.session_state.inventory = new_inventory
            st.success(f"✓ Loaded {len(new_inventory)} items!")
            st.rerun()
    except Exception as e:
        st.error(f"Error loading file: {e}")

# Statistics
stats_cols = st.columns(3)

total_items = len(st.session_state.inventory)
counted_items = sum(1 for item in st.session_state.inventory if item['counted'])
total_quantity = sum(item['quantity'] for item in st.session_state.inventory)

with stats_cols[0]:
    st.markdown(f"""
    <div class="stat-card">
        <div class="stat-number">{total_items}</div>
        <div class="stat-label">Total Items</div>
    </div>
    """, unsafe_allow_html=True)

with stats_cols[1]:
    st.markdown(f"""
    <div class="stat-card">
        <div class="stat-number">{counted_items}</div>
        <div class="stat-label">Counted</div>
    </div>
    """, unsafe_allow_html=True)

with stats_cols[2]:
    st.markdown(f"""
    <div class="stat-card">
        <div class="stat-number">{total_quantity}</div>
        <div class="stat-label">Total Units</div>
    </div>
    """, unsafe_allow_html=True)

st.markdown("<br>", unsafe_allow_html=True)

# Search box
search_term = st.text_input(
    "Search products...",
    placeholder="Search products...",
    label_visibility="collapsed",
    key="search"
)

# Filter results
if search_term:
    filtered = [
        item for item in st.session_state.inventory
        if search_term.lower() in item['name'].lower() or
           search_term.lower() in item['category'].lower()
    ]

    if not filtered:
        st.info("No items found")
    else:
        st.write(f"**Found {len(filtered)} items:**")

        for idx, item in enumerate(filtered):
            col1, col2 = st.columns([4, 1])

            with col1:
                counted_badge = f" ✓ {item['quantity']}" if item['counted'] else ""
                st.markdown(f"""
                **{item['name']}**{counted_badge}
                <small style='color: #86868b;'>{item['size']} - {item['category']}</small>
                """, unsafe_allow_html=True)

            with col2:
                if st.button("Select", key=f"select_{item['name']}_{item['size']}_{idx}"):
                    st.session_state.selected_item = item
                    st.rerun()

            st.markdown("<hr style='margin: 10px 0; border: none; border-top: 1px solid #f0f0f0;'>", unsafe_allow_html=True)

# Modal for quantity input
if st.session_state.selected_item:
    item = st.session_state.selected_item

    st.markdown("---")
    st.subheader(f"Adding to: {item['name']}")
    current_qty = f" (Current: {item['quantity']})" if item['quantity'] > 0 else ""
    st.caption(f"{item['size']} - {item['category']}{current_qty}")

    col1, col2, col3 = st.columns([2, 1, 1])

    with col1:
        qty = st.number_input(
            "Quantity to ADD",
            min_value=0.0,
            step=0.5,
            value=1.0,
            key="qty_input"
        )

    with col2:
        if st.button("✅ Save", type="primary", use_container_width=True):
            # Find and update the item in inventory
            for inv_item in st.session_state.inventory:
                if (inv_item['name'] == item['name'] and
                    inv_item['size'] == item['size'] and
                    inv_item['category'] == item['category']):
                    inv_item['quantity'] += qty
                    inv_item['counted'] = True
                    break

            st.session_state.selected_item = None
            st.success(f"Added {qty} units!")
            st.rerun()

    with col3:
        if st.button("Cancel", use_container_width=True):
            st.session_state.selected_item = None
            st.rerun()

# View Results button (bottom)
st.markdown("<br><br>", unsafe_allow_html=True)

if st.button("📋 View Results", type="primary", use_container_width=True):
    st.session_state.show_results = True

# Results modal
if st.session_state.get('show_results', False):
    st.markdown("---")
    st.subheader("📋 Inventory Results")

    # Create results text
    results_text = "Product\tSize\tQuantity\n"
    for item in st.session_state.inventory:
        results_text += f"{item['name']}\t{item['size']}\t{item['quantity']}\n"

    # Display in text area
    st.text_area(
        "Copy this data:",
        value=results_text,
        height=300,
        label_visibility="collapsed"
    )

    # Download button
    csv_data = results_text.encode('utf-8')
    st.download_button(
        label="📥 Download as CSV",
        data=csv_data,
        file_name=f"inventory_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt",
        mime="text/plain"
    )

    col1, col2 = st.columns(2)
    with col1:
        st.info("💡 Tip: Select all text above (Ctrl+A) and copy (Ctrl+C) to paste into Excel")
    with col2:
        if st.button("Close", use_container_width=True):
            st.session_state.show_results = False
            st.rerun()
