"""
Unified Inventory Tracker - Streamlit Application
Combines simple search-based counting with advanced voice input and UPC scanning
"""

import streamlit as st
import pandas as pd
import io
from datetime import datetime
import re
import difflib
from typing import Optional, Tuple, List

# --- Optional: Voice input (browser-based speech recognition) ---
try:
    from streamlit_mic_recorder import speech_to_text
    MIC_AVAILABLE = True
except ImportError:
    MIC_AVAILABLE = False

# --- Optional: Better fuzzy matching ---
try:
    from rapidfuzz import fuzz
    HAVE_RAPIDFUZZ = True
except ImportError:
    HAVE_RAPIDFUZZ = False

# ============================================================================
# CONFIG & CONSTANTS
# ============================================================================

st.set_page_config(
    page_title="Inventory Tracker Pro",
    page_icon="📦",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Template columns for inventory data
TEMPLATE_COLUMNS = [
    "category",
    "item",
    "size",
    "measuring_unit",
    "qty_current",
    "qty_previous",
    "par",
    "vendor",
    "upc",
]
NUMERIC_COLS = ["qty_current", "qty_previous", "par"]

# ============================================================================
# TEXT PARSING UTILITIES
# ============================================================================

# Fraction word mappings
FRACTION_WORDS = {
    "half": 0.5, "a half": 0.5, "one half": 0.5,
    "quarter": 0.25, "a quarter": 0.25, "one quarter": 0.25,
    "three quarters": 0.75, "three quarter": 0.75,
    "¾": 0.75, "¼": 0.25, "½": 0.5,
}

# Number word mappings
NUMBER_WORDS = {
    "zero": 0, "one": 1, "a": 1, "an": 1, "two": 2, "three": 3,
    "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8,
    "nine": 9, "ten": 10, "eleven": 11, "twelve": 12,
}

# Unit words to filter out
UNIT_WORDS = {
    "bottle", "bottles", "can", "cans", "bag", "bags", "box", "boxes",
    "case", "cases", "unit", "units", "pack", "packs", "piece", "pieces",
    "dozen", "dozens", "liter", "liters", "l", "ml", "gallon", "gallons"
}

# Brand/label aliases for fuzzy matching
ALIASES = {
    "bullet": "bulleit", "bulit": "bulleit", "bulet": "bulleit",
    "jamison": "jameson", "jonny": "johnnie", "johnny": "johnnie",
    "gray goose": "grey goose", "moet": "moët",
    "cap morgan": "captain morgan", "capitan morgan": "captain morgan",
    "titos": "tito's", "tito": "tito's", "titoss": "tito's",
    "hennessey": "hennessy", "casamigo": "casamigos",
    "buffalo tree": "buffalo trace", "buffalo trees": "buffalo trace",
    "makers": "maker's", "absoloute": "absolut",
    "jw black": "johnnie walker black",
    "jw blue": "johnnie walker blue",
}


def apply_aliases(text: str) -> str:
    """Apply brand name aliases to text."""
    s = " " + text.lower() + " "
    pairs = sorted(ALIASES.items(), key=lambda kv: -len(kv[0]))
    for src, dst in pairs:
        pattern = r"(?<![a-z0-9])" + re.escape(src) + r"(?![a-z0-9])"
        s = re.sub(pattern, " " + dst + " ", s)
    return re.sub(r"\s+", " ", s).strip()


def text_to_number(text: str) -> float:
    """
    Parse quantity from text including:
    - Regular numbers: "5", "3.5"
    - Number words: "five", "three"
    - Fractions: "half", "quarter", "three quarters"
    - Decimals: "four point three"
    - Mixed: "two and a half"
    """
    t = text.strip().lower()

    # Try direct numeric match first
    m = re.search(r"(\d+(?:\.\d+)?)", t)
    if m:
        try:
            return float(m.group(1))
        except ValueError:
            pass

    # Check for fraction words
    for k, v in FRACTION_WORDS.items():
        if k in t:
            return float(v)

    # Handle "X and a half/quarter" patterns
    m2 = re.search(
        r"(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(and\s+)?(a\s+)?(half|halves|quarter|quarters)",
        t
    )
    if m2:
        n_word = m2.group(1)
        unit = m2.group(4)
        n = NUMBER_WORDS.get(n_word, None)
        if n is None:
            try:
                n = float(n_word)
            except ValueError:
                n = 0
        fraction = 0.5 if unit.startswith("half") else 0.25
        return n + fraction

    # Handle "X point Y" (e.g., "four point three")
    if "point" in t:
        parts = t.split("point")
        left = parts[0].strip().split()[-1] if parts[0].strip() else ""
        right = parts[1].strip().split()[0] if len(parts) > 1 else ""
        try:
            left_val = NUMBER_WORDS.get(left, float(left))
        except ValueError:
            left_val = NUMBER_WORDS.get(left, 0)
        try:
            if right in NUMBER_WORDS:
                right_val = NUMBER_WORDS[right]
                s = f"{int(left_val)}.{int(right_val)}"
            else:
                s = f"{int(left_val)}.{re.sub(r'[^0-9]', '', right) or '0'}"
            return float(s)
        except ValueError:
            pass

    # Try word-by-word accumulation
    toks = re.findall(r"[a-zA-Z½¼¾]+|\d+(?:\.\d+)?", t)
    acc = 0.0
    consumed_any = False
    for tok in toks:
        tok_low = tok.lower()
        if tok_low in NUMBER_WORDS:
            acc += NUMBER_WORDS[tok_low]
            consumed_any = True
        elif tok_low in FRACTION_WORDS:
            acc += FRACTION_WORDS[tok_low]
            consumed_any = True
    if consumed_any:
        return acc

    raise ValueError(f"Couldn't parse quantity from: {text!r}")


def normalize(s: str) -> str:
    """Normalize text for matching."""
    s = apply_aliases(s)
    s = s.lower()
    s = re.sub(r"[^a-z0-9\s'&\-]", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def tokens(s: str):
    """Extract word tokens from text."""
    return set(re.findall(r"[a-z0-9']+", normalize(s)))


def extract_item_query(line: str) -> str:
    """Extract item name by removing quantities and units."""
    s = normalize(line)
    toks = s.split()
    keep = []
    for tok in toks:
        if tok in NUMBER_WORDS or tok in FRACTION_WORDS or tok in UNIT_WORDS:
            continue
        if re.fullmatch(r"\d+(\.\d+)?", tok):
            continue
        keep.append(tok)
    return " ".join(keep).strip()


def score_match(query_norm: str, candidate_norm: str) -> float:
    """Calculate fuzzy match score between query and candidate."""
    score = 0.0

    # Exact/substring matches
    if query_norm == candidate_norm:
        score += 60
    if query_norm and query_norm in candidate_norm:
        score += 40

    qtok = tokens(query_norm)
    ctok = tokens(candidate_norm)

    if qtok:
        inter = qtok & ctok
        if ctok:
            score += 100 * (len(inter) / max(1, len(ctok))) * 0.5
        score += 100 * (len(inter) / max(1, len(qtok))) * 0.3

    # Fuzzy ratio
    if HAVE_RAPIDFUZZ:
        score += 0.6 * fuzz.token_set_ratio(query_norm, candidate_norm)
        score += 0.4 * fuzz.partial_ratio(query_norm, candidate_norm)
    else:
        score += 60 * difflib.SequenceMatcher(None, query_norm, candidate_norm).ratio()

    return score


def find_best_match(query: str, items: List[str], threshold: float = 30.0) -> Tuple[Optional[int], float]:
    """Find the best matching item index and score."""
    q = extract_item_query(query)
    q = apply_aliases(q)

    if not q:
        return None, 0.0

    best_idx = None
    best_score = -1

    for i, item in enumerate(items):
        s = score_match(q, normalize(item))
        if s > best_score:
            best_score = s
            best_idx = i

    if best_score < threshold:
        return None, best_score

    return best_idx, best_score


# ============================================================================
# SESSION STATE MANAGEMENT
# ============================================================================

def init_session_state():
    """Initialize all session state variables."""
    defaults = {
        "items": pd.DataFrame(columns=TEMPLATE_COLUMNS),
        "history": {},
        "search_term": "",
        "selected_item_idx": None,
        "last_scan_upc": "",
        "stats_refresh": 0,
    }
    for k, v in defaults.items():
        if k not in st.session_state:
            st.session_state[k] = v


def coerce_numeric(df: pd.DataFrame) -> pd.DataFrame:
    """Convert numeric columns to proper types."""
    for c in NUMERIC_COLS:
        if c in df.columns:
            df[c] = pd.to_numeric(df[c], errors="coerce").fillna(0)
    return df


def ensure_columns(df: pd.DataFrame) -> pd.DataFrame:
    """Ensure all required columns exist."""
    for col in TEMPLATE_COLUMNS:
        if col not in df.columns:
            df[col] = ""
    return df[TEMPLATE_COLUMNS]


def get_stats(df: pd.DataFrame) -> dict:
    """Calculate inventory statistics."""
    return {
        "total_items": len(df),
        "counted_items": len(df[df["qty_current"] > 0]),
        "total_quantity": df["qty_current"].sum(),
        "categories": df["category"].nunique() if "category" in df.columns else 0,
    }


# ============================================================================
# DEFAULT INVENTORY DATA (from HTML version)
# ============================================================================

def load_default_inventory() -> pd.DataFrame:
    """Load default bar inventory data."""
    # Sample of items from the HTML version
    default_items = [
        {"category": "VODKA", "item": "Absolut", "size": "1L", "measuring_unit": "bottle"},
        {"category": "VODKA", "item": "Belvedere", "size": "1L", "measuring_unit": "bottle"},
        {"category": "VODKA", "item": "Grey Goose", "size": "1L", "measuring_unit": "bottle"},
        {"category": "VODKA", "item": "Titos", "size": "1L", "measuring_unit": "bottle"},
        {"category": "TEQUILA", "item": "Casamigos Blanco", "size": "1L", "measuring_unit": "bottle"},
        {"category": "TEQUILA", "item": "Don Julio 1942", "size": "750ml", "measuring_unit": "bottle"},
        {"category": "TEQUILA", "item": "Patron Silver", "size": "750ml", "measuring_unit": "bottle"},
        {"category": "GIN", "item": "Hendricks", "size": "1L", "measuring_unit": "bottle"},
        {"category": "GIN", "item": "Tanqueray", "size": "1L", "measuring_unit": "bottle"},
        {"category": "WHISKEY", "item": "Bulleit Bourbon", "size": "1L", "measuring_unit": "bottle"},
        {"category": "WHISKEY", "item": "Jack Daniels", "size": "1L", "measuring_unit": "bottle"},
        {"category": "WHISKEY", "item": "Jameson", "size": "1L", "measuring_unit": "bottle"},
        {"category": "WHISKEY", "item": "Makers Mark", "size": "1L", "measuring_unit": "bottle"},
        {"category": "RUM", "item": "Bacardi Superior", "size": "1L", "measuring_unit": "bottle"},
        {"category": "RUM", "item": "Captain Morgan", "size": "1L", "measuring_unit": "bottle"},
        {"category": "COGNAC", "item": "Hennessy VS", "size": "1L", "measuring_unit": "bottle"},
        {"category": "CHAMPAGNE", "item": "Moet & Chandon", "size": "750ml", "measuring_unit": "bottle"},
        {"category": "CHAMPAGNE", "item": "Veuve Clicquot", "size": "750ml", "measuring_unit": "bottle"},
        {"category": "BEER", "item": "Corona", "size": "12oz", "measuring_unit": "bottle"},
        {"category": "BEER", "item": "Heineken", "size": "12oz", "measuring_unit": "bottle"},
    ]

    df = pd.DataFrame(default_items)
    df["qty_current"] = 0
    df["qty_previous"] = 0
    df["par"] = 0
    df["vendor"] = ""
    df["upc"] = ""

    return ensure_columns(df)


# ============================================================================
# UI COMPONENTS
# ============================================================================

def render_stats_cards(stats: dict):
    """Render statistics cards."""
    col1, col2, col3, col4 = st.columns(4)

    with col1:
        st.metric("Total Items", stats["total_items"])
    with col2:
        st.metric("Counted", stats["counted_items"])
    with col3:
        st.metric("Total Units", f"{stats['total_quantity']:.1f}")
    with col4:
        st.metric("Categories", stats["categories"])


def render_search_ui():
    """Render the search-based counting interface (inspired by HTML version)."""
    st.header("🔍 Quick Count - Search & Add")

    df = st.session_state["items"]

    # Search box
    search_term = st.text_input(
        "Search products...",
        value=st.session_state.get("search_term", ""),
        placeholder="Type to search items...",
        key="search_input"
    )

    if search_term:
        # Filter items
        items_list = df["item"].fillna("").tolist()
        filtered_indices = []

        for i, item in enumerate(items_list):
            if search_term.lower() in item.lower():
                filtered_indices.append(i)

        if not filtered_indices:
            st.info("No items found. Try a different search term.")
        else:
            st.write(f"Found {len(filtered_indices)} items:")

            # Display results
            for idx in filtered_indices[:10]:  # Limit to 10 results
                row = df.iloc[idx]
                col1, col2, col3 = st.columns([3, 1, 1])

                with col1:
                    counted_badge = f" ✓ {row['qty_current']:.1f}" if row['qty_current'] > 0 else ""
                    st.write(f"**{row['item']}**{counted_badge}")
                    st.caption(f"{row['size']} - {row['category']}")

                with col2:
                    current_qty = row['qty_current']
                    st.write(f"Current: {current_qty:.1f}")

                with col3:
                    if st.button("Select", key=f"select_{idx}"):
                        st.session_state["selected_item_idx"] = idx
                        st.rerun()

    # Quantity input modal
    if st.session_state.get("selected_item_idx") is not None:
        idx = st.session_state["selected_item_idx"]
        row = df.iloc[idx]

        st.markdown("---")
        st.subheader(f"Adding to: {row['item']}")
        st.caption(f"{row['size']} - {row['category']}")

        col1, col2, col3 = st.columns([2, 1, 1])

        with col1:
            qty_to_add = st.number_input(
                "Quantity to ADD",
                min_value=0.0,
                step=0.5,
                value=1.0,
                key="qty_input"
            )

        with col2:
            if st.button("✅ Save", type="primary", use_container_width=True):
                df.at[idx, "qty_current"] = df.at[idx, "qty_current"] + qty_to_add
                st.session_state["items"] = df
                st.session_state["selected_item_idx"] = None
                st.session_state["search_term"] = ""
                st.success(f"Added {qty_to_add} units!")
                st.rerun()

        with col3:
            if st.button("Cancel", use_container_width=True):
                st.session_state["selected_item_idx"] = None
                st.rerun()


def render_voice_upc_ui():
    """Render voice input and UPC scanning interface."""
    st.header("🎤 Advanced Count - Voice & UPC")

    df = st.session_state["items"]

    tab1, tab2 = st.tabs(["Voice Input", "UPC Scan"])

    with tab1:
        if not MIC_AVAILABLE:
            st.warning("Voice input not available. Install with: `pip install streamlit-mic-recorder`")
            st.info("You can still use manual text input below.")

        st.write("### Speak or Type")
        st.caption("Example: 'Grey Goose five bottles' or 'Titos three point five'")

        # Voice capture
        if MIC_AVAILABLE:
            voice_text = speech_to_text(
                language='en-US',
                start_prompt="🎙️ Start Speaking",
                stop_prompt="Stop",
                just_once=True,
                use_container_width=True
            )
            if voice_text:
                st.session_state["voice_input"] = voice_text

        # Manual text input
        manual_input = st.text_input(
            "Or type manually:",
            value=st.session_state.get("voice_input", ""),
            placeholder="e.g., Grey Goose five bottles"
        )

        if st.button("Parse & Add") and manual_input:
            try:
                # Parse quantity
                qty = text_to_number(manual_input)

                # Find matching item
                items_list = df["item"].fillna("").tolist()
                match_idx, score = find_best_match(manual_input, items_list)

                if match_idx is not None:
                    row = df.iloc[match_idx]
                    st.success(f"✓ Matched: **{row['item']}** (score: {score:.1f})")
                    st.info(f"Quantity: {qty}")

                    if st.button("Confirm & Add"):
                        df.at[match_idx, "qty_current"] = df.at[match_idx, "qty_current"] + qty
                        st.session_state["items"] = df
                        st.session_state["voice_input"] = ""
                        st.success(f"Added {qty} units to {row['item']}!")
                        st.rerun()
                else:
                    st.error("No matching item found. Try different keywords.")

            except ValueError as e:
                st.error(f"Error parsing: {e}")

    with tab2:
        st.write("### Scan or Enter UPC")
        upc_input = st.text_input(
            "UPC/Barcode:",
            value=st.session_state.get("last_scan_upc", ""),
            placeholder="e.g., 080480280045"
        )

        if st.button("Scan") and upc_input:
            matches = df.index[df["upc"].astype(str) == upc_input].tolist()

            if not matches:
                st.warning("UPC not found in inventory.")
            elif len(matches) == 1:
                idx = matches[0]
                row = df.iloc[idx]
                st.success(f"Found: **{row['item']}** - {row['category']}")

                qty = st.number_input("Quantity to add:", min_value=0.0, step=1.0, value=1.0)
                if st.button("Add"):
                    df.at[idx, "qty_current"] = df.at[idx, "qty_current"] + qty
                    st.session_state["items"] = df
                    st.session_state["last_scan_upc"] = ""
                    st.success(f"Added {qty} units!")
                    st.rerun()
            else:
                st.info("Multiple matches found. Please select:")
                for idx in matches:
                    row = df.iloc[idx]
                    if st.button(f"{row['item']} - {row['vendor']}", key=f"upc_{idx}"):
                        st.session_state["selected_item_idx"] = idx
                        st.rerun()


def render_manage_inventory():
    """Render full inventory management interface."""
    st.header("📊 Manage Inventory")

    df = st.session_state["items"]

    # Actions
    col1, col2, col3, col4 = st.columns(4)

    with col1:
        if st.button("Reset Current Counts"):
            df["qty_current"] = 0
            st.session_state["items"] = df
            st.success("All counts reset to 0!")
            st.rerun()

    with col2:
        if st.button("Load Default Inventory"):
            st.session_state["items"] = load_default_inventory()
            st.success("Default inventory loaded!")
            st.rerun()

    with col3:
        # Export button
        csv = df.to_csv(index=False).encode("utf-8")
        st.download_button(
            "Export CSV",
            csv,
            f"inventory_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv",
            "text/csv"
        )

    with col4:
        # Save to history
        if st.button("Save Snapshot"):
            today = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            st.session_state["history"][today] = df.copy()
            st.success(f"Snapshot saved: {today}")

    # View selector
    view_mode = st.radio(
        "View by:",
        ["All Items", "By Category", "By Vendor", "Items Needing Reorder"],
        horizontal=True
    )

    # Filter and display
    if view_mode == "By Category":
        df = df.sort_values(["category", "item"])
    elif view_mode == "By Vendor":
        df = df.sort_values(["vendor", "item"])
    elif view_mode == "Items Needing Reorder":
        df = df[df["qty_current"] < df["par"]]

    # Editable dataframe
    st.write("### Inventory Data")
    edited_df = st.data_editor(
        df,
        num_rows="dynamic",
        use_container_width=True,
        column_config={
            "qty_current": st.column_config.NumberColumn("Current Qty", format="%.1f"),
            "qty_previous": st.column_config.NumberColumn("Previous Qty", format="%.1f"),
            "par": st.column_config.NumberColumn("Par Level", format="%.0f"),
        }
    )

    if st.button("Save Changes"):
        st.session_state["items"] = coerce_numeric(edited_df)
        st.success("Changes saved!")
        st.rerun()


def render_history():
    """Render inventory history/snapshots."""
    st.header("📅 Inventory History")

    if not st.session_state["history"]:
        st.info("No snapshots saved yet. Use 'Save Snapshot' in Manage Inventory to create one.")
    else:
        # List snapshots
        snapshots = sorted(st.session_state["history"].keys(), reverse=True)

        selected_snapshot = st.selectbox("Select Snapshot", snapshots)

        if selected_snapshot:
            df = st.session_state["history"][selected_snapshot]

            col1, col2 = st.columns([3, 1])
            with col1:
                st.write(f"### Snapshot: {selected_snapshot}")
            with col2:
                csv = df.to_csv(index=False).encode("utf-8")
                st.download_button(
                    "Export This Snapshot",
                    csv,
                    f"snapshot_{selected_snapshot.replace(' ', '_').replace(':', '')}.csv",
                    "text/csv"
                )

            # Show stats
            stats = get_stats(df)
            render_stats_cards(stats)

            # Show data
            st.dataframe(df, use_container_width=True)


def render_upload():
    """Render file upload interface."""
    st.header("📂 Upload Inventory")

    st.write("### Download Template")

    template_df = pd.DataFrame(
        [{
            "category": "SPIRITS",
            "item": "Grey Goose Vodka",
            "size": "750ml",
            "measuring_unit": "bottle",
            "qty_current": 0,
            "qty_previous": 0,
            "par": 8,
            "vendor": "Empire Merchants",
            "upc": "080480280045",
        }],
        columns=TEMPLATE_COLUMNS
    )

    col1, col2 = st.columns(2)

    with col1:
        csv = template_df.to_csv(index=False).encode("utf-8")
        st.download_button(
            "📄 Download CSV Template",
            csv,
            "inventory_template.csv",
            "text/csv",
            use_container_width=True
        )

    with col2:
        excel_buf = io.BytesIO()
        with pd.ExcelWriter(excel_buf, engine="xlsxwriter") as writer:
            template_df.to_excel(writer, index=False, sheet_name="Inventory")
        st.download_button(
            "📊 Download Excel Template",
            excel_buf.getvalue(),
            "inventory_template.xlsx",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            use_container_width=True
        )

    st.write("### Upload File")

    uploaded_file = st.file_uploader(
        "Choose CSV or Excel file",
        type=["csv", "xlsx", "xls"],
        help="Upload your completed inventory template"
    )

    if uploaded_file:
        try:
            if uploaded_file.name.lower().endswith(".csv"):
                df = pd.read_csv(uploaded_file)
            else:
                df = pd.read_excel(uploaded_file)

            df = ensure_columns(df)
            df = coerce_numeric(df)

            st.write("### Preview")
            st.dataframe(df.head(10), use_container_width=True)

            st.write(f"**Total rows:** {len(df)}")

            if st.button("✅ Import This Data", type="primary"):
                st.session_state["items"] = df
                st.success(f"Successfully imported {len(df)} items!")
                st.rerun()

        except Exception as e:
            st.error(f"Error reading file: {e}")


# ============================================================================
# MAIN APP
# ============================================================================

def main():
    """Main application entry point."""
    init_session_state()

    # Sidebar navigation
    st.sidebar.title("📦 Inventory Tracker Pro")

    page = st.sidebar.radio(
        "Navigation",
        [
            "Dashboard",
            "Quick Count",
            "Voice & UPC",
            "Manage Inventory",
            "Upload Data",
            "History"
        ]
    )

    st.sidebar.markdown("---")

    # Display stats in sidebar
    if not st.session_state["items"].empty:
        stats = get_stats(st.session_state["items"])
        st.sidebar.metric("Total Items", stats["total_items"])
        st.sidebar.metric("Counted", stats["counted_items"])
        st.sidebar.metric("Total Units", f"{stats['total_quantity']:.1f}")

    st.sidebar.markdown("---")
    st.sidebar.caption("Made with ❤️ using Streamlit")

    # Route to appropriate page
    if page == "Dashboard":
        st.title("📊 Dashboard")

        if st.session_state["items"].empty:
            st.info("No inventory data loaded yet.")
            col1, col2 = st.columns(2)
            with col1:
                if st.button("Load Default Inventory", type="primary", use_container_width=True):
                    st.session_state["items"] = load_default_inventory()
                    st.success("Default inventory loaded!")
                    st.rerun()
            with col2:
                if st.button("Upload Custom Data", use_container_width=True):
                    st.session_state["page"] = "Upload Data"
                    st.rerun()
        else:
            stats = get_stats(st.session_state["items"])
            render_stats_cards(stats)

            st.markdown("---")

            col1, col2 = st.columns(2)

            with col1:
                st.subheader("Quick Actions")
                if st.button("🔍 Start Quick Count", use_container_width=True):
                    st.session_state["page"] = "Quick Count"
                    st.rerun()
                if st.button("🎤 Voice Input", use_container_width=True):
                    st.session_state["page"] = "Voice & UPC"
                    st.rerun()
                if st.button("📊 Manage Data", use_container_width=True):
                    st.session_state["page"] = "Manage Inventory"
                    st.rerun()

            with col2:
                st.subheader("Recent Activity")
                df = st.session_state["items"]
                recent = df[df["qty_current"] > 0].tail(5)
                if not recent.empty:
                    for _, row in recent.iterrows():
                        st.write(f"✓ {row['item']}: {row['qty_current']:.1f} {row['measuring_unit']}")
                else:
                    st.info("No items counted yet.")

    elif page == "Quick Count":
        render_search_ui()

    elif page == "Voice & UPC":
        render_voice_upc_ui()

    elif page == "Manage Inventory":
        render_manage_inventory()

    elif page == "Upload Data":
        render_upload()

    elif page == "History":
        render_history()


if __name__ == "__main__":
    main()
