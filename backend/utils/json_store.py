import json
import os
import threading
from typing import Any


class JsonStore:
    """Thread-safe JSON file storage utility."""

    def __init__(self, file_path: str):
        self.file_path = file_path
        self._lock = threading.Lock()
        self._ensure_dir()

    def _ensure_dir(self):
        dir_path = os.path.dirname(self.file_path)
        if dir_path and not os.path.exists(dir_path):
            os.makedirs(dir_path, exist_ok=True)

    def read_all(self) -> list[dict]:
        with self._lock:
            if not os.path.exists(self.file_path):
                return []
            try:
                with open(self.file_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    return data if isinstance(data, list) else []
            except (json.JSONDecodeError, IOError):
                return []

    def write_all(self, data: list[dict]):
        with self._lock:
            self._ensure_dir()
            with open(self.file_path, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)

    def append(self, item: dict):
        with self._lock:
            data = self._read_unsafe()
            data.append(item)
            self._write_unsafe(data)

    def find_by_id(self, item_id: str) -> dict | None:
        data = self.read_all()
        for item in data:
            if item.get("id") == item_id:
                return item
        return None

    def update(self, item_id: str, new_data: dict) -> dict | None:
        with self._lock:
            data = self._read_unsafe()
            for i, item in enumerate(data):
                if item.get("id") == item_id:
                    data[i].update(new_data)
                    self._write_unsafe(data)
                    return data[i]
            return None

    def delete(self, item_id: str) -> bool:
        with self._lock:
            data = self._read_unsafe()
            new_data = [item for item in data if item.get("id") != item_id]
            if len(new_data) == len(data):
                return False
            self._write_unsafe(new_data)
            return True

    def find_by_field(self, field: str, value: Any) -> list[dict]:
        data = self.read_all()
        return [item for item in data if item.get(field) == value]

    def _read_unsafe(self) -> list[dict]:
        if not os.path.exists(self.file_path):
            return []
        try:
            with open(self.file_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                return data if isinstance(data, list) else []
        except (json.JSONDecodeError, IOError):
            return []

    def _write_unsafe(self, data: list[dict]):
        self._ensure_dir()
        with open(self.file_path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
