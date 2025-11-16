"""
Session Manager Module
Handles inventory session management
"""

from datetime import datetime
from typing import Dict, List, Optional
from modules.database import Database

class SessionManager:
    def __init__(self, database: Database):
        self.db = database

    def start_session(self) -> int:
        """
        Start a new inventory session
        Returns:
            Session ID
        """
        session_id = self.db.create_session()
        return session_id

    def end_session(self, session_id: int):
        """End an active session"""
        self.db.end_session(session_id)

    def add_entry(self, session_id: int, item_id: int,
                  quantity_change: int, voice_input: str = "") -> int:
        """
        Add an entry to the session
        Args:
            session_id: ID of the session
            item_id: ID of the item
            quantity_change: Quantity change (positive or negative)
            voice_input: Original voice input text
        Returns:
            Entry ID
        """
        entry_id = self.db.add_session_entry(
            session_id,
            item_id,
            quantity_change,
            voice_input
        )
        return entry_id

    def get_session(self, session_id: int) -> Optional[Dict]:
        """Get session details"""
        return self.db.get_session(session_id)

    def get_session_entries(self, session_id: int) -> List[Dict]:
        """Get all entries for a session"""
        return self.db.get_session_entries(session_id)

    def get_session_summary(self, session_id: int) -> Dict:
        """
        Get session summary with statistics
        Returns:
            Dictionary with summary data
        """
        session = self.db.get_session(session_id)
        entries = self.db.get_session_entries(session_id)

        if not session:
            return {}

        # Calculate duration
        start_time = datetime.fromisoformat(session['start_time'])
        if session['end_time']:
            end_time = datetime.fromisoformat(session['end_time'])
            duration = (end_time - start_time).total_seconds()
        else:
            duration = (datetime.now() - start_time).total_seconds()

        # Group by item
        item_breakdown = {}
        for entry in entries:
            item_name = entry['name']
            if item_name not in item_breakdown:
                item_breakdown[item_name] = {
                    'barcode': entry['barcode'],
                    'quantity': 0,
                    'unit': entry['unit']
                }
            item_breakdown[item_name]['quantity'] += entry['quantity_change']

        return {
            'session_id': session_id,
            'start_time': session['start_time'],
            'end_time': session['end_time'],
            'duration_seconds': duration,
            'total_scans': session['total_scans'],
            'total_quantity': session['total_quantity'],
            'unique_items': len(item_breakdown),
            'item_breakdown': item_breakdown,
            'status': session['status']
        }

    def export_session_csv(self, session_id: int) -> str:
        """
        Export session as CSV format
        Returns:
            CSV string
        """
        entries = self.db.get_session_entries(session_id)

        if not entries:
            return ""

        # Create CSV
        lines = ["Timestamp,Barcode,Item Name,Quantity Change,Voice Input,Unit"]

        for entry in entries:
            line = f"{entry['timestamp']},{entry['barcode']},{entry['name']}," \
                   f"{entry['quantity_change']},{entry.get('voice_input', '')}," \
                   f"{entry['unit']}"
            lines.append(line)

        return "\n".join(lines)

    def export_session_json(self, session_id: int) -> str:
        """
        Export session as JSON format
        Returns:
            JSON string
        """
        import json

        summary = self.get_session_summary(session_id)
        entries = self.db.get_session_entries(session_id)

        export_data = {
            'session': summary,
            'entries': entries
        }

        return json.dumps(export_data, indent=2, default=str)
