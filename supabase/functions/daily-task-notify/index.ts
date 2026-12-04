// daily-task-notify Edge Function
// 毎朝タスクボードの状況をLINEグループに通知する「AI番頭」
//
// 必要な Supabase Secrets:
//   LINE_CHANNEL_ACCESS_TOKEN — LINE Messaging API のチャネルアクセストークン
//   LINE_GROUP_ID             — 通知先LINEグループのID
//   SUPABASE_SERVICE_ROLE_KEY — Supabase のサービスロールキー（RLS回避用）

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const SB_URL = Deno.env.get("SUPABASE_URL") || "";
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
const LINE_TOKEN = Deno.env.get("LINE_CHANNEL_ACCESS_TOKEN") || "";
const LINE_GROUP_ID = Deno.env.get("LINE_GROUP_ID") || "";

// ダッシュボードURL
const DASHBOARD_URL = "https://forumauto-rgb.github.io/forumauto-estimate/ダッシュボード.html";

interface CaseTask {
  id: string;
  estimate_no: string;
  task_type: string;
  description: string;
  assignee: string | null;
  status: string;
  due_date: string | null;
  created_at: string;
  completed_at: string | null;
}

interface Estimate {
  estimate_no: string;
  customer_name: string;
  car_name: string;
  repair_status: string;
}

serve(async (req: Request) => {
  try {
    // CORS対応
    if (req.method === "OPTIONS") {
      return new Response("ok", {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, GET",
          "Access-Control-Allow-Headers": "Authorization, Content-Type",
        },
      });
    }

    const headers = {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`,
      "Content-Type": "application/json",
    };

    // 1) 未完了タスクを取得
    const tasksRes = await fetch(
      `${SB_URL}/rest/v1/case_tasks?status=neq.完了&order=due_date.asc.nullslast,sort_order.asc`,
      { headers }
    );
    const openTasks: CaseTask[] = await tasksRes.json();

    // 2) 昨日完了したタスクを取得
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);
    const completedRes = await fetch(
      `${SB_URL}/rest/v1/case_tasks?status=eq.完了&completed_at=gte.${yesterdayStr}T00:00:00&order=completed_at.desc`,
      { headers }
    );
    const completedTasks: CaseTask[] = await completedRes.json();

    // 3) 見積データ取得（案件名表示用）
    const estNos = [...new Set([
      ...openTasks.map(t => t.estimate_no),
      ...completedTasks.map(t => t.estimate_no),
    ])].filter(Boolean);

    let estMap: Record<string, Estimate> = {};
    if (estNos.length > 0) {
      const estRes = await fetch(
        `${SB_URL}/rest/v1/estimates?select=estimate_no,customer_name,car_name,repair_status&estimate_no=in.(${estNos.map(n => `"${n}"`).join(",")})`,
        { headers }
      );
      const estimates: Estimate[] = await estRes.json();
      for (const e of estimates) {
        estMap[e.estimate_no] = e;
      }
    }

    // 4) 今日の日付
    const now = new Date();
    // JSTに変換
    const jstOffset = 9 * 60 * 60 * 1000;
    const jstNow = new Date(now.getTime() + jstOffset);
    const todayStr = jstNow.toISOString().slice(0, 10);
    const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
    const dateLabel = `${jstNow.getFullYear()}年${jstNow.getMonth() + 1}月${jstNow.getDate()}日（${weekdays[jstNow.getDay()]}）`;

    // 5) タスク分類
    const overdueTasks = openTasks.filter(t => t.due_date && t.due_date < todayStr);
    const todayTasks = openTasks.filter(t => t.due_date && t.due_date === todayStr);
    const staleTasks = openTasks.filter(t => {
      if (t.due_date) return false; // 期限付きは上で処理
      const created = new Date(t.created_at);
      const daysSince = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
      return daysSince >= 3 && t.status === "未着手";
    });

    // 6) 担当者別サマリー
    const assigneeSummary: Record<string, { total: number; overdue: number }> = {};
    for (const t of openTasks) {
      const name = t.assignee || "未割当";
      if (!assigneeSummary[name]) assigneeSummary[name] = { total: 0, overdue: 0 };
      assigneeSummary[name].total++;
      if (t.due_date && t.due_date < todayStr) {
        assigneeSummary[name].overdue++;
      }
    }

    // 7) メッセージ組み立て
    let msg = `📋 おはようございます！本日のタスク状況です\n${dateLabel}\n`;
    msg += `━━━━━━━━━━━━━━━\n`;

    // 期限超過
    if (overdueTasks.length > 0) {
      msg += `\n⚠ 期限超過 (${overdueTasks.length}件)\n`;
      for (const t of overdueTasks) {
        const est = estMap[t.estimate_no];
        const custName = est ? `${est.customer_name}様` : t.estimate_no;
        const daysOver = Math.floor((new Date(todayStr).getTime() - new Date(t.due_date!).getTime()) / (1000 * 60 * 60 * 24));
        msg += `・${t.estimate_no} ${custName}：${t.description}\n`;
        msg += `　→ ${daysOver}日超過（${t.assignee || "未割当"}）\n`;
      }
    }

    // 本日期限
    if (todayTasks.length > 0) {
      msg += `\n📌 本日期限 (${todayTasks.length}件)\n`;
      for (const t of todayTasks) {
        const est = estMap[t.estimate_no];
        const custName = est ? `${est.customer_name}様` : t.estimate_no;
        msg += `・${t.estimate_no} ${custName}：${t.description}（${t.assignee || "未割当"}）\n`;
      }
    }

    // 長期未着手
    if (staleTasks.length > 0) {
      msg += `\n🔸 3日以上未着手 (${staleTasks.length}件)\n`;
      for (const t of staleTasks.slice(0, 5)) {
        const est = estMap[t.estimate_no];
        const custName = est ? `${est.customer_name}様` : t.estimate_no;
        msg += `・${t.estimate_no} ${custName}：${t.description}（${t.assignee || "未割当"}）\n`;
      }
      if (staleTasks.length > 5) {
        msg += `　…他${staleTasks.length - 5}件\n`;
      }
    }

    // 通知なし
    if (overdueTasks.length === 0 && todayTasks.length === 0 && staleTasks.length === 0) {
      msg += `\n✨ 緊急のタスクはありません！\n`;
    }

    // 担当者サマリー
    msg += `\n━━━━━━━━━━━━━━━\n`;
    msg += `👤 担当者別サマリー\n`;
    for (const [name, s] of Object.entries(assigneeSummary)) {
      msg += `・${name}：残タスク ${s.total}件`;
      if (s.overdue > 0) msg += `（うち超過${s.overdue}件）`;
      msg += `\n`;
    }

    // 昨日完了
    if (completedTasks.length > 0) {
      msg += `\n✅ 昨日完了: ${completedTasks.length}件\n`;
    }

    msg += `\n詳細はダッシュボードで確認 →\n${DASHBOARD_URL}`;

    // 8) LINE送信
    if (LINE_TOKEN && LINE_GROUP_ID) {
      const lineRes = await fetch("https://api.line.me/v2/bot/message/push", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${LINE_TOKEN}`,
        },
        body: JSON.stringify({
          to: LINE_GROUP_ID,
          messages: [
            {
              type: "text",
              text: msg,
            },
          ],
        }),
      });

      if (!lineRes.ok) {
        const errBody = await lineRes.text();
        console.error("LINE送信エラー:", lineRes.status, errBody);
        return new Response(
          JSON.stringify({ success: false, error: "LINE送信失敗", detail: errBody }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    } else {
      console.warn("LINE_CHANNEL_ACCESS_TOKEN or LINE_GROUP_ID not set. Skipping LINE send.");
    }

    return new Response(
      JSON.stringify({
        success: true,
        summary: {
          overdue: overdueTasks.length,
          today: todayTasks.length,
          stale: staleTasks.length,
          completed_yesterday: completedTasks.length,
          total_open: openTasks.length,
        },
        message_preview: msg,
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (err) {
    console.error("daily-task-notify error:", err);
    return new Response(
      JSON.stringify({ success: false, error: String(err) }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
