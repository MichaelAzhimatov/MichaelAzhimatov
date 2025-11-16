"""
Database module for inventory management
Uses SQLite for data persistence
"""

import sqlite3
from datetime import datetime
from typing import List, Dict, Optional
import os

class Database:
    def __init__(self, db_path="inventory.db"):
        self.db_path = db_path
        self.init_database()

    def get_connection(self):
        """Get database connection"""
        return sqlite3.connect(self.db_path)

    def init_database(self):
        """Initialize database tables"""
        conn = self.get_connection()
        cursor = conn.cursor()

        # Items table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                barcode TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                description TEXT,
                base_quantity INTEGER DEFAULT 0,
                current_quantity INTEGER DEFAULT 0,
                unit TEXT DEFAULT 'units',
                category TEXT,
                is_custom BOOLEAN DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Sessions table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                end_time TIMESTAMP,
                status TEXT DEFAULT 'active',
                total_scans INTEGER DEFAULT 0,
                total_quantity INTEGER DEFAULT 0
            )
        """)

        # Session entries table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS session_entries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id INTEGER NOT NULL,
                item_id INTEGER NOT NULL,
                quantity_change INTEGER NOT NULL,
                voice_input TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (session_id) REFERENCES sessions(id),
                FOREIGN KEY (item_id) REFERENCES items(id)
            )
        """)

        conn.commit()
        conn.close()

        # Add sample data if empty
        if self.get_item_count() == 0:
            self.add_sample_items()

    def add_sample_items(self):
        """Add sample items for testing"""
        sample_items = [
            ("012345678901", "Apple Juice 1L", "Fresh apple juice", 50, "units", "Beverages"),
            ("012345678902", "Coca-Cola 330ml", "Coca-Cola classic", 100, "units", "Beverages"),
            ("012345678903", "Milk 2L", "Fresh whole milk", 30, "units", "Dairy"),
            ("012345678904", "Bread Loaf", "Whole wheat bread", 25, "units", "Bakery"),
            ("012345678905", "Bananas", "Fresh bananas", 15, "kg", "Produce"),
        ]

        for barcode, name, desc, qty, unit, category in sample_items:
            self.add_or_update_item(barcode, name, desc, qty, unit, category)

    # ==================== ITEMS ====================

    def add_or_update_item(self, barcode: str, name: str, description: str = "",
                           quantity: int = 0, unit: str = "units", category: str = "") -> int:
        """Add new item or update existing"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO items (barcode, name, description, base_quantity, current_quantity, unit, category)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(barcode) DO UPDATE SET
                name = excluded.name,
                description = excluded.description,
                base_quantity = excluded.base_quantity,
                current_quantity = excluded.current_quantity,
                unit = excluded.unit,
                category = excluded.category,
                updated_at = CURRENT_TIMESTAMP
        """, (barcode, name, description, quantity, quantity, unit, category))

        item_id = cursor.lastrowid
        conn.commit()
        conn.close()

        return item_id

    def get_item_by_barcode(self, barcode: str) -> Optional[Dict]:
        """Get item by barcode"""
        conn = self.get_connection()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM items WHERE barcode = ?", (barcode,))
        row = cursor.fetchone()

        conn.close()

        if row:
            return dict(row)
        return None

    def get_item_by_id(self, item_id: int) -> Optional[Dict]:
        """Get item by ID"""
        conn = self.get_connection()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM items WHERE id = ?", (item_id,))
        row = cursor.fetchone()

        conn.close()

        if row:
            return dict(row)
        return None

    def get_all_items(self, limit: Optional[int] = None) -> List[Dict]:
        """Get all items"""
        conn = self.get_connection()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        if limit:
            cursor.execute("SELECT * FROM items ORDER BY updated_at DESC LIMIT ?", (limit,))
        else:
            cursor.execute("SELECT * FROM items ORDER BY name")

        rows = cursor.fetchall()
        conn.close()

        return [dict(row) for row in rows]

    def search_items(self, query: str) -> List[Dict]:
        """Search items by name or description"""
        conn = self.get_connection()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        search_term = f"%{query}%"
        cursor.execute("""
            SELECT * FROM items
            WHERE name LIKE ? OR description LIKE ? OR barcode LIKE ?
            ORDER BY name
        """, (search_term, search_term, search_term))

        rows = cursor.fetchall()
        conn.close()

        return [dict(row) for row in rows]

    def update_item_quantity(self, item_id: int, quantity_change: int):
        """Update item quantity"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE items
            SET current_quantity = current_quantity + ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        """, (quantity_change, item_id))

        conn.commit()
        conn.close()

    def delete_item(self, item_id: int):
        """Delete an item"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute("DELETE FROM items WHERE id = ?", (item_id,))

        conn.commit()
        conn.close()

    def get_item_count(self) -> int:
        """Get total item count"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute("SELECT COUNT(*) FROM items")
        count = cursor.fetchone()[0]

        conn.close()
        return count

    # ==================== SESSIONS ====================

    def create_session(self) -> int:
        """Create new session"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO sessions (start_time, status)
            VALUES (CURRENT_TIMESTAMP, 'active')
        """)

        session_id = cursor.lastrowid
        conn.commit()
        conn.close()

        return session_id

    def end_session(self, session_id: int):
        """End a session"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE sessions
            SET end_time = CURRENT_TIMESTAMP,
                status = 'completed'
            WHERE id = ?
        """, (session_id,))

        conn.commit()
        conn.close()

    def get_session(self, session_id: int) -> Optional[Dict]:
        """Get session by ID"""
        conn = self.get_connection()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM sessions WHERE id = ?", (session_id,))
        row = cursor.fetchone()

        conn.close()

        if row:
            return dict(row)
        return None

    def get_all_sessions(self) -> List[Dict]:
        """Get all sessions"""
        conn = self.get_connection()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM sessions ORDER BY start_time DESC")
        rows = cursor.fetchall()

        conn.close()
        return [dict(row) for row in rows]

    def get_session_count(self) -> int:
        """Get total session count"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute("SELECT COUNT(*) FROM sessions")
        count = cursor.fetchone()[0]

        conn.close()
        return count

    def add_session_entry(self, session_id: int, item_id: int,
                         quantity_change: int, voice_input: str = "") -> int:
        """Add entry to session"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO session_entries (session_id, item_id, quantity_change, voice_input)
            VALUES (?, ?, ?, ?)
        """, (session_id, item_id, quantity_change, voice_input))

        entry_id = cursor.lastrowid

        # Update session totals
        cursor.execute("""
            UPDATE sessions
            SET total_scans = total_scans + 1,
                total_quantity = total_quantity + ?
            WHERE id = ?
        """, (quantity_change, session_id))

        conn.commit()
        conn.close()

        return entry_id

    def get_session_entries(self, session_id: int) -> List[Dict]:
        """Get all entries for a session"""
        conn = self.get_connection()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        cursor.execute("""
            SELECT
                se.id,
                se.timestamp,
                se.quantity_change,
                se.voice_input,
                i.barcode,
                i.name,
                i.unit
            FROM session_entries se
            JOIN items i ON se.item_id = i.id
            WHERE se.session_id = ?
            ORDER BY se.timestamp DESC
        """, (session_id,))

        rows = cursor.fetchall()
        conn.close()

        return [dict(row) for row in rows]

    # ==================== UTILITY ====================

    def clear_all_data(self):
        """Clear all data from database"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute("DELETE FROM session_entries")
        cursor.execute("DELETE FROM sessions")
        cursor.execute("DELETE FROM items")

        conn.commit()
        conn.close()

        # Re-add sample items
        self.add_sample_items()
