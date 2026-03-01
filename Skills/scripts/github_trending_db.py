#!/usr/bin/env python3
"""
GitHub Trending Database Module
提供 SQLite 持久化存储
"""

import sqlite3
from pathlib import Path
from datetime import datetime
from typing import List, Dict, Optional
import json

DATABASE_PATH = Path.home() / ".github-trending" / "trending.db"


def get_db_connection():
    """获取数据库连接"""
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    # 启用 WAL 模式以支持并发
    conn.execute("PRAGMA journal_mode=WAL")
    return conn


def init_schema():
    """初始化数据库表结构"""
    conn = get_db_connection()
    cursor = conn.cursor()

    # 仓库表
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS repos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            repo_path TEXT UNIQUE NOT NULL,
            description TEXT,
            language TEXT,
            first_seen DATE,
            last_seen DATE,
            metadata TEXT,  -- JSON 存储额外信息
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # 每日快照表
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS daily_snapshots (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            repo_id INTEGER NOT NULL,
            snapshot_date DATE NOT NULL,
            rank INTEGER,
            stars_total INTEGER,
            stars_today INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (repo_id) REFERENCES repos(id),
            UNIQUE(repo_id, snapshot_date)
        )
    """)

    # 信号表
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS signals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            signal_type TEXT NOT NULL,
            repo_id INTEGER,
            snapshot_date DATE NOT NULL,
            details TEXT,  -- JSON 存储信号详情
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (repo_id) REFERENCES repos(id)
        )
    """)

    # 创建索引
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_snapshots_date ON daily_snapshots(snapshot_date)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_snapshots_repo ON daily_snapshots(repo_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_signals_date ON signals(snapshot_date)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_signals_type ON signals(signal_type)")

    conn.commit()
    conn.close()
    print(f"Database initialized: {DATABASE_PATH}")


def upsert_repo(repo_data: Dict) -> int:
    """插入或更新仓库信息，返回 repo_id"""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO repos (repo_path, description, language, first_seen, last_seen)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(repo_path) DO UPDATE SET
            description = excluded.description,
            language = excluded.language,
            last_seen = excluded.last_seen,
            updated_at = CURRENT_TIMESTAMP
    """, (
        repo_data['repo'],
        repo_data.get('description', ''),
        repo_data.get('language', ''),
        repo_data.get('first_seen', datetime.now().date()),
        datetime.now().date()
    ))

    repo_id = cursor.lastrowid
    if repo_id == 0:
        # 如果是 UPDATE，获取现有的 repo_id
        cursor.execute("SELECT id FROM repos WHERE repo_path = ?", (repo_data['repo'],))
        repo_id = cursor.fetchone()['id']

    conn.commit()
    conn.close()
    return repo_id


def insert_snapshot(repo_id: int, snapshot_data: Dict, date: datetime) -> int:
    """插入每日快照"""
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("""
            INSERT INTO daily_snapshots (repo_id, snapshot_date, rank, stars_total, stars_today)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(repo_id, snapshot_date) DO UPDATE SET
                rank = excluded.rank,
                stars_total = excluded.stars_total,
                stars_today = excluded.stars_today
        """, (
            repo_id,
            date.date(),
            snapshot_data.get('rank'),
            int(snapshot_data.get('stars', 0).replace(',', '')),
            int(snapshot_data.get('today', 0).replace(',', ''))
        ))
        conn.commit()
        return cursor.lastrowid
    except Exception as e:
        print(f"Error inserting snapshot: {e}")
        conn.rollback()
        return 0
    finally:
        conn.close()


def insert_signal(signal_type: str, repo_id: Optional[int], date: datetime, details: Dict):
    """插入信号记录"""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO signals (signal_type, repo_id, snapshot_date, details)
        VALUES (?, ?, ?, ?)
    """, (
        signal_type,
        repo_id,
        date.date(),
        json.dumps(details, ensure_ascii=False)
    ))

    conn.commit()
    conn.close()


def get_repo_history(repo_path: str, days: int = 7) -> List[Dict]:
    """获取仓库的历史数据"""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT ds.snapshot_date, ds.rank, ds.stars_total, ds.stars_today
        FROM daily_snapshots ds
        JOIN repos r ON ds.repo_id = r.id
        WHERE r.repo_path = ?
        AND ds.snapshot_date >= date('now', '-' || ? || ' days')
        ORDER BY ds.snapshot_date DESC
    """, (repo_path, days))

    rows = cursor.fetchall()
    conn.close()

    return [dict(row) for row in rows]


def check_sustained_trending(repo_path: str, min_days: int = 3) -> Optional[Dict]:
    """检查仓库是否持续热门"""
    history = get_repo_history(repo_path, days=30)
    if len(history) >= min_days:
        return {
            'repo_path': repo_path,
            'consecutive_days': len(history),
            'total_growth': sum(r['stars_today'] for r in history)
        }
    return None


def get_date_range_data(start_date: datetime, end_date: datetime) -> List[Dict]:
    """获取日期范围内的所有数据"""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT r.repo_path, r.description, r.language,
               ds.snapshot_date, ds.rank, ds.stars_total, ds.stars_today
        FROM daily_snapshots ds
        JOIN repos r ON ds.repo_id = r.id
        WHERE ds.snapshot_date BETWEEN ? AND ?
        ORDER BY ds.snapshot_date DESC, ds.rank ASC
    """, (start_date.date(), end_date.date()))

    rows = cursor.fetchall()
    conn.close()

    return [dict(row) for row in rows]


if __name__ == "__main__":
    # 初始化数据库
    init_schema()
    print("Database schema created successfully!")
