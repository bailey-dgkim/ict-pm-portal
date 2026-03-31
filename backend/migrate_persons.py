"""
persons 테이블에 신규 컬럼 추가 — 한 번만 실행.
python migrate_persons.py
"""
import os
from dotenv import load_dotenv
load_dotenv()

import psycopg2
from urllib.parse import urlparse

url = urlparse(os.getenv("DATABASE_URL", "postgresql://pm_user:pm_password123@localhost:5432/ict_pm_portal"))
conn = psycopg2.connect(
    host=url.hostname, port=url.port or 5432,
    dbname=url.path.lstrip("/"),
    user=url.username, password=url.password,
)
cur = conn.cursor()

migrations = [
    "ALTER TABLE persons ADD COLUMN IF NOT EXISTS project_name TEXT",
    "ALTER TABLE persons ADD COLUMN IF NOT EXISTS person_status TEXT DEFAULT 'active'",
    "ALTER TABLE persons ADD COLUMN IF NOT EXISTS departure_progress TEXT",
    "ALTER TABLE persons ADD COLUMN IF NOT EXISTS consent_doc_location TEXT",
    "ALTER TABLE persons ADD COLUMN IF NOT EXISTS llm_summary TEXT",
]

for sql in migrations:
    try:
        cur.execute(sql)
        print(f"OK {sql}")
    except Exception as e:
        print(f"SKIP {e}")

conn.commit()
cur.close()
conn.close()
print("Migration complete.")
