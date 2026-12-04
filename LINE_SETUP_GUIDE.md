# AI番頭 LINE通知セットアップ手順

## 概要
毎朝8時にタスクボードの状況をLINEグループに自動通知します。

---

## ステップ1: LINE公式アカウントを作成

1. **LINE Business ID** にログイン
   - https://account.line.biz/login にアクセス
   - LINEアカウントまたはメールアドレスでログイン

2. **LINE公式アカウントを作成**
   - 「アカウントを作成」をクリック
   - アカウント名: `AI番頭` （好きな名前でOK）
   - 業種: 「サービス業」→「自動車」
   - 無料プラン（コミュニケーションプラン）を選択

3. **Messaging API を有効化**
   - LINE公式アカウント管理画面 → 右上「設定」
   - 左メニュー「Messaging API」をクリック
   - 「Messaging APIを利用する」をクリック
   - プロバイダーを選択（なければ新規作成: 「フォーラムオート」）
   - 確認して「OK」

---

## ステップ2: チャネルアクセストークンを取得

1. **LINE Developers Console** を開く
   - https://developers.line.biz/console/
   - 作成したプロバイダー → チャネルをクリック

2. **チャネルアクセストークンを発行**
   - 「Messaging API設定」タブ
   - 一番下の「チャネルアクセストークン（長期）」
   - 「発行」をクリック
   - 表示されたトークンをコピーして保存

---

## ステップ3: AI番頭をLINEグループに追加

1. LINE公式アカウント管理画面で
   - 設定 → 「アカウント設定」
   - 「グループ・複数人トークへの参加を許可する」をONにする

2. 社内LINEグループに「AI番頭」を友だち追加してグループに招待

---

## ステップ4: グループIDを取得

AI番頭がグループに参加すると、Webhook経由でグループIDを取得できます。

### 簡単な方法（一時的なWebhook設定）

1. LINE Developers Console → Messaging API設定
2. 「Webhook URL」に以下を設定:
   ```
   https://uhppgdwbyrijnqpvusxw.supabase.co/functions/v1/line-group-id-getter
   ```
3. 「Webhookの利用」をONにする
4. グループでAI番頭に何かメッセージを送る
5. Supabaseのログでグループ ID（`C` で始まる文字列）を確認

※ または仁志さんから「グループIDが分からない」とお伝えいただければ、
   グループID取得用の補助ツールを作成します。

---

## ステップ5: Supabase にシークレットを設定

Supabase ダッシュボード → Edge Functions → Secrets に以下を追加:

| キー                        | 値                           |
|----------------------------|------------------------------|
| `LINE_CHANNEL_ACCESS_TOKEN` | ステップ2で取得したトークン     |
| `LINE_GROUP_ID`             | ステップ4で取得したグループID   |

---

## ステップ6: Edge Function をデプロイ

```bash
cd forumauto-estimate
npx supabase functions deploy daily-task-notify --no-verify-jwt
```

---

## ステップ7: テスト送信

ダッシュボードの「AI番頭テスト送信」ボタンを押すか、
以下のURLにアクセスしてテスト:

```
https://uhppgdwbyrijnqpvusxw.supabase.co/functions/v1/daily-task-notify
```

---

## ステップ8: 毎朝自動実行の設定

Supabase SQL エディタで以下を実行:

```sql
-- pg_cron と pg_net を有効化（初回のみ）
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- 毎朝8時（JST = UTC 23:00前日）に実行
SELECT cron.schedule(
  'daily-task-notify',
  '0 23 * * *',
  $$
  SELECT net.http_post(
    url := 'https://uhppgdwbyrijnqpvusxw.supabase.co/functions/v1/daily-task-notify',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key', true),
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb
  );
  $$
);
```

---

## 完成！

毎朝8時に社内LINEグループに自動で通知が届きます。
