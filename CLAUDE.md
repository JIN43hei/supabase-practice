# CLAUDE.md

@AGENTS.md

## 概要

AI 夢占い・深層心理ジャーナル。ログインした人が夢を記録すると、Gemini が分析とシンボル抽出を行い、Supabase に保存する。

## 技術スタック

- Next.js (App Router) / TypeScript / React / Tailwind CSS
- Supabase（認証・データベース、`@supabase/ssr`）
- Gemini API（`@google/genai`）
- Vercel（デプロイ先）

## 守るルール

- AI モデルは `gemini-3.5-flash-lite` を維持する。`gemini-2.5-flash` は 404 になるため使わない。
- `.env.local` の中身は絶対にコミットしない・出力しない。

## コマンド

- `npm run dev` — 開発サーバー
- `npm run build` — 本番ビルド
- `npm run lint` — ESLint

## 構成

- `proxy.ts` — ログイン状態の更新と、未ログイン時の `/private` 保護
- `utils/supabase/` — Supabase クライアント（`server.ts` / `client.ts`）
- `app/page.tsx` — トップページ
- `app/login/page.tsx` — ログイン・新規登録画面
- `app/actions.ts` — 認証の Server Action（`signIn` / `signUp` / `signOut`）と `saveNote`
- `app/auth/callback/route.ts` — 確認メールのリンクからの戻り先
- `app/auth/error/page.tsx` — 認証失敗時の戻り先
- `app/private/page.tsx` — 会員ページ（夢の一覧を取得）
- `app/private/DreamJournalClient.tsx` — 夢ジャーナルの画面
- `app/private/dream-actions.ts` — Gemini での分析、夢の保存・削除

## 環境変数（名前のみ）

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `GEMINI_API_KEY`（サーバー側のみ。`NEXT_PUBLIC_` を付けない）

## データベース

テーブル定義と RLS ポリシーはこのリポジトリに含まれていない。以下はコードから読み取れる列。

- `dreams`: `id`, `user_id`, `content`, `mood`, `analysis`, `symbols`, `created_at`
- `notes`: `user_id`, `content`, `updated_at`
