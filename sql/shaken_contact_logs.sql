-- 車検交信記録テーブル作成（2026-12-11）
-- Supabase SQL Editor で一括実行してください。何度実行しても安全です。
--
-- vehicle_inspections の実際のカラム名に合わせて修正済み:
--   vehicle_name → car_model / expiry_date → inspection_due_date / status → notice_status
--   （ビューの出力名は vehicle_name / expiry_date / status のまま）
--   memo は既にあるので IF NOT EXISTS でスキップされます

-- ① vehicle_inspections にカラム追加
ALTER TABLE vehicle_inspections
  ADD COLUMN IF NOT EXISTS scheduled_date date,
  ADD COLUMN IF NOT EXISTS completed_date date,
  ADD COLUMN IF NOT EXISTS memo text;

-- ② 交信記録テーブル作成
CREATE TABLE IF NOT EXISTS shaken_contact_logs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  inspection_id bigint NOT NULL REFERENCES vehicle_inspections(id) ON DELETE CASCADE,
  contact_date date NOT NULL DEFAULT CURRENT_DATE,
  contact_type text NOT NULL DEFAULT '電話',
  content text NOT NULL,
  staff text NOT NULL,
  next_action text,
  next_action_date date,
  created_at timestamptz DEFAULT now()
);

-- ③ 検索用インデックス
CREATE INDEX IF NOT EXISTS idx_shaken_contact_inspection
  ON shaken_contact_logs(inspection_id);

CREATE INDEX IF NOT EXISTS idx_shaken_contact_next_date
  ON shaken_contact_logs(next_action_date)
  WHERE next_action_date IS NOT NULL;

-- ④ RLS有効化＋ポリシー（再実行時のエラー防止のため DROP してから作成）
ALTER TABLE shaken_contact_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "shaken_contact_logs_select" ON shaken_contact_logs;
CREATE POLICY "shaken_contact_logs_select"
  ON shaken_contact_logs FOR SELECT
  TO anon USING (true);

DROP POLICY IF EXISTS "shaken_contact_logs_insert" ON shaken_contact_logs;
CREATE POLICY "shaken_contact_logs_insert"
  ON shaken_contact_logs FOR INSERT
  TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "shaken_contact_logs_update" ON shaken_contact_logs;
CREATE POLICY "shaken_contact_logs_update"
  ON shaken_contact_logs FOR UPDATE
  TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "shaken_contact_logs_delete" ON shaken_contact_logs;
CREATE POLICY "shaken_contact_logs_delete"
  ON shaken_contact_logs FOR DELETE
  TO anon USING (true);

-- ⑤ AI番頭用ビュー
CREATE OR REPLACE VIEW shaken_today_followup AS
SELECT
  vi.id AS inspection_id,
  vi.customer_name,
  vi.phone,
  vi.car_model AS vehicle_name,
  vi.plate_number,
  vi.inspection_due_date AS expiry_date,
  vi.notice_status AS status,
  vi.scheduled_date,
  cl.next_action,
  cl.next_action_date,
  cl.contact_date AS last_contact_date,
  cl.content AS last_contact_content
FROM vehicle_inspections vi
LEFT JOIN LATERAL (
  SELECT *
  FROM shaken_contact_logs
  WHERE inspection_id = vi.id
  ORDER BY contact_date DESC, created_at DESC
  LIMIT 1
) cl ON true
WHERE COALESCE(vi.notice_status, '') <> '完了'
  AND (
    cl.next_action_date <= CURRENT_DATE
    OR vi.scheduled_date = CURRENT_DATE
  )
ORDER BY
  CASE WHEN vi.scheduled_date = CURRENT_DATE THEN 0 ELSE 1 END,
  cl.next_action_date ASC NULLS LAST;

-- ビューを anon から読めるようにする
GRANT SELECT ON shaken_today_followup TO anon;
