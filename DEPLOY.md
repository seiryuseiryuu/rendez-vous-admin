# Rendez-vous Admin - Vercelデプロイ手順

## 1. Vercelアカウント作成（未作成の場合）
https://vercel.com/signup でアカウントを作成

## 2. Vercel CLIインストール
```bash
npm install -g vercel
```

## 3. デプロイ実行
```bash
cd rendez-vous-admin
vercel
```

初回デプロイ時に以下を聞かれます：
- Set up and deploy? → Yes
- Which scope? → 自分のアカウントを選択
- Link to existing project? → No（新規作成）
- Project name? → rendez-vous-admin
- Directory? → ./

## 4. 環境変数の設定
Vercelダッシュボード → Settings → Environment Variables で以下を設定：

| 変数名 | 値 |
|--------|-----|
| NEXT_PUBLIC_SUPABASE_URL | https://hurnozmnonwcriwnjwps.supabase.co |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | （Supabaseから取得したAnon Key） |

## 5. 本番デプロイ
```bash
vercel --prod
```

## デプロイ後のURL
https://rendez-vous-admin.vercel.app （自動生成されるドメイン）

---

## カスタムドメイン設定（任意）
Vercelダッシュボード → Domains で独自ドメインを追加可能
