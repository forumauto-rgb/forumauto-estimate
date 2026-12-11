-- ============================================================
-- ★ Supabase SQL Editorで実行してください ★
-- ============================================================
-- 日次LINE通知関数 v3（v2 + 車検フォローセクション追加）2026-12-11
-- v2（sql/daily_line_notify_v2.sql）からの変更は「車検フォロー」部分の追加のみ。
-- 既存のセクション（作業予定・タスク・保険フォロー）は一切変更していません。
--
-- 車検フォローの「今日」は日本時間で判定します（DBのcurrent_dateはUTCのため）。
-- shaken_today_followup ビューは内部でCURRENT_DATE(UTC)を使っており、
-- 朝9時前の実行だと前日扱いになるので、ビューと同じ条件をこの関数内で直接JOINしています。
-- 入庫予定日は vehicle_inspections.booking_date を使います（scheduled_dateは使わない）。

CREATE OR REPLACE FUNCTION daily_line_notify()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  token text;
  group_id text;
  msg text := '';
  r record;
  cnt integer := 0;
  task_cnt integer := 0;
  ins_overdue integer := 0;
  ins_unpaid integer := 0;
  today date := current_date;
  jst_today date := (now() AT TIME ZONE 'Asia/Tokyo')::date;
  shaken_call_cnt integer := 0;
  shaken_in_cnt integer := 0;
  req_id integer;
  res integer;
BEGIN
  -- シークレット取得
  SELECT decrypted_secret INTO token
    FROM vault.decrypted_secrets
   WHERE name = 'LINE_CHANNEL_ACCESS_TOKEN';

  SELECT decrypted_secret INTO group_id
    FROM vault.decrypted_secrets
   WHERE name = 'LINE_GROUP_ID';

  IF token IS NULL OR group_id IS NULL THEN
    RAISE NOTICE 'LINE credentials not found in vault';
    RETURN;
  END IF;

  -- ヘッダー
  msg := '🔧 フォーラムオート 朝の業務レポート' || chr(10);
  msg := msg || '━━━━━━━━━━━━━━━' || chr(10);
  msg := msg || '📅 ' || to_char(today, 'YYYY年MM月DD日（Dy）') || chr(10);
  msg := msg || '' || chr(10);

  -- ========== 本日の作業予定 ==========
  msg := msg || '📋 本日の作業予定' || chr(10);
  msg := msg || '─────────────' || chr(10);

  FOR r IN
    SELECT
      e.estimate_no,
      COALESCE(r2.customer_name, '（未登録）') as customer_name,
      COALESCE(r2.car_model, '') as car_model
    FROM estimates e
    LEFT JOIN receptions r2 ON r2.id = e.reception_id
    WHERE e.status IN ('作業中', '入庫済')
    ORDER BY e.created_at
    LIMIT 10
  LOOP
    cnt := cnt + 1;
    msg := msg || cnt || '. ' || r.customer_name;
    IF r.car_model <> '' THEN
      msg := msg || '（' || r.car_model || '）';
    END IF;
    msg := msg || chr(10);
    msg := msg || '   見積No: ' || r.estimate_no || chr(10);
  END LOOP;

  IF cnt = 0 THEN
    msg := msg || '  現在作業中の案件はありません' || chr(10);
  END IF;

  msg := msg || '' || chr(10);

  -- ========== 期限が近いタスク ==========
  msg := msg || '⏰ 期限が近いタスク' || chr(10);
  msg := msg || '─────────────' || chr(10);

  FOR r IN
    SELECT
      t.title,
      t.due_date,
      COALESCE(e.estimate_no, '') as estimate_no,
      CASE
        WHEN t.due_date < today THEN '🔴 期限超過'
        WHEN t.due_date = today THEN '🟡 本日期限'
        ELSE '🟢 ' || to_char(t.due_date, 'MM/DD') || 'まで'
      END as urgency
    FROM tasks t
    LEFT JOIN estimates e ON e.id = t.estimate_id
    WHERE t.status NOT IN ('完了', 'キャンセル')
      AND t.due_date <= today + interval '3 days'
    ORDER BY t.due_date
    LIMIT 10
  LOOP
    task_cnt := task_cnt + 1;
    msg := msg || '  ' || r.urgency || ' ' || r.title || chr(10);
    IF r.estimate_no <> '' THEN
      msg := msg || '   見積No: ' || r.estimate_no || chr(10);
    END IF;
  END LOOP;

  IF task_cnt = 0 THEN
    msg := msg || '  期限が近いタスクはありません ✅' || chr(10);
  END IF;

  msg := msg || '' || chr(10);

  -- ========== 保険会社フォロー ==========
  msg := msg || '🏢 保険会社フォロー' || chr(10);
  msg := msg || '─────────────' || chr(10);

  -- 回答期限超過
  FOR r IN
    SELECT
      estimate_no,
      insurance_company,
      status,
      response_due_date,
      (today - response_due_date) as overdue_days
    FROM insurance_tracking
    WHERE status IN ('見積提出済', '回答待ち')
      AND response_due_date < today
    ORDER BY response_due_date
    LIMIT 10
  LOOP
    ins_overdue := ins_overdue + 1;
    msg := msg || '  🔴 回答期限超過（' || r.overdue_days || '日）' || chr(10);
    msg := msg || '   ' || COALESCE(r.insurance_company, '不明') || ' / ' || r.estimate_no || chr(10);
  END LOOP;

  -- 入金期限超過
  FOR r IN
    SELECT
      estimate_no,
      insurance_company,
      payment_due_date,
      agreed_amount,
      (today - payment_due_date) as overdue_days
    FROM insurance_tracking
    WHERE status = '請求済'
      AND payment_due_date < today
    ORDER BY payment_due_date
    LIMIT 10
  LOOP
    ins_unpaid := ins_unpaid + 1;
    msg := msg || '  🔴 入金期限超過（' || r.overdue_days || '日）' || chr(10);
    msg := msg || '   ' || COALESCE(r.insurance_company, '不明') || ' / ' || r.estimate_no;
    IF r.agreed_amount IS NOT NULL THEN
      msg := msg || ' / ' || to_char(r.agreed_amount, 'FM999,999,999') || '円';
    END IF;
    msg := msg || chr(10);
  END LOOP;

  IF ins_overdue = 0 AND ins_unpaid = 0 THEN
    msg := msg || '  期限超過の案件はありません ✅' || chr(10);
  END IF;

  msg := msg || '' || chr(10);

  -- ========== 車検フォロー ==========
  msg := msg || '━━━━━━━━━━━━━━' || chr(10);
  msg := msg || '📋 車検フォロー' || chr(10);
  msg := msg || '━━━━━━━━━━━━━━' || chr(10);

  -- 今日電話すべきお客さん（最新の交信記録の次アクション予定日が今日以前、未完了、今日入庫ではない）
  msg := msg || '【📞 今日電話すべきお客さん】' || chr(10);
  FOR r IN
    SELECT
      vi.customer_name,
      COALESCE(vi.car_model, '') AS car_model,
      vi.inspection_due_date,
      COALESCE(NULLIF(cl.next_action, ''), '要連絡') AS next_action,
      cl.next_action_date
    FROM vehicle_inspections vi
    JOIN LATERAL (
      SELECT next_action, next_action_date
        FROM shaken_contact_logs
       WHERE inspection_id = vi.id
       ORDER BY contact_date DESC, created_at DESC
       LIMIT 1
    ) cl ON true
    WHERE COALESCE(vi.notice_status, '') <> '完了'
      AND cl.next_action_date <= jst_today
      AND vi.booking_date IS DISTINCT FROM jst_today
    ORDER BY cl.next_action_date, vi.inspection_due_date
  LOOP
    shaken_call_cnt := shaken_call_cnt + 1;
    IF shaken_call_cnt <= 15 THEN
      msg := msg || '・' || COALESCE(r.customer_name, '（名前なし）') || '様';
      IF r.car_model <> '' THEN
        msg := msg || '（' || r.car_model || '）';
      END IF;
      msg := msg || '車検満了 ' || COALESCE(to_char(r.inspection_due_date, 'FMMM/FMDD'), '不明');
      msg := msg || ' → ' || r.next_action;
      IF r.next_action_date < jst_today THEN
        msg := msg || '（' || to_char(r.next_action_date, 'FMMM/FMDD') || '予定・遅れ）';
      END IF;
      msg := msg || chr(10);
    END IF;
  END LOOP;

  IF shaken_call_cnt = 0 THEN
    msg := msg || 'なし' || chr(10);
  ELSIF shaken_call_cnt > 15 THEN
    msg := msg || '…他' || (shaken_call_cnt - 15) || '件（車検案内管理で確認）' || chr(10);
  END IF;

  msg := msg || '' || chr(10);

  -- 今日の入庫予定
  msg := msg || '【🔧 今日の入庫予定】' || chr(10);
  FOR r IN
    SELECT
      vi.customer_name,
      COALESCE(vi.car_model, '') AS car_model
    FROM vehicle_inspections vi
    WHERE vi.booking_date = jst_today
    ORDER BY vi.id
  LOOP
    shaken_in_cnt := shaken_in_cnt + 1;
    IF shaken_in_cnt <= 15 THEN
      msg := msg || '・' || COALESCE(r.customer_name, '（名前なし）') || '様';
      IF r.car_model <> '' THEN
        msg := msg || '（' || r.car_model || '）';
      END IF;
      msg := msg || '車検' || chr(10);
    END IF;
  END LOOP;

  IF shaken_in_cnt = 0 THEN
    msg := msg || 'なし' || chr(10);
  ELSIF shaken_in_cnt > 15 THEN
    msg := msg || '…他' || (shaken_in_cnt - 15) || '件' || chr(10);
  END IF;

  msg := msg || '' || chr(10);

  -- ========== フッター ==========
  IF cnt = 0 AND task_cnt = 0 AND ins_overdue = 0 AND ins_unpaid = 0 THEN
    msg := msg || '🎉 本日は緊急の対応事項はありません！' || chr(10);
  END IF;

  msg := msg || '━━━━━━━━━━━━━━━' || chr(10);
  msg := msg || '💡 ダッシュボードで詳細を確認できます';

  -- LINE送信
  SELECT net.http_post(
    url := 'https://api.line.me/v2/bot/message/push',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || token
    ),
    body := jsonb_build_object(
      'to', group_id,
      'messages', jsonb_build_array(
        jsonb_build_object(
          'type', 'text',
          'text', msg
        )
      )
    )
  ) INTO req_id;

  RAISE NOTICE 'LINE notification sent, request_id: %', req_id;
END;
$$;
