-- ステップC Part1: 保険会社フォロー管理テーブル
-- insurance_tracking table for tracking insurance company interactions

CREATE TABLE IF NOT EXISTS insurance_tracking (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reception_id INTEGER,
  estimate_no TEXT NOT NULL,
  insurance_company TEXT,
  adjuster_name TEXT,
  adjuster_contact TEXT,
  fault_ratio TEXT,
  status TEXT NOT NULL DEFAULT '見積準備中',
  estimate_sent_date DATE,
  response_due_date DATE,
  agreement_date DATE,
  agreed_amount NUMERIC,
  invoice_sent_date DATE,
  payment_due_date DATE,
  payment_received_date DATE,
  follow_up_count INTEGER DEFAULT 0,
  last_follow_up_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- インデックス
CREATE INDEX idx_insurance_tracking_estimate_no ON insurance_tracking(estimate_no);
CREATE INDEX idx_insurance_tracking_status ON insurance_tracking(status);

-- RLS
ALTER TABLE insurance_tracking ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to insurance_tracking"
  ON insurance_tracking FOR ALL USING (true) WITH CHECK (true);
