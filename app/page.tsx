import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { signOut } from "@/app/actions";

// このページは開くたびにログイン状態を確かめるので、あらかじめ作っておかない
export const instant = false;

export default async function Home() {
  // ここから先は、ページを開いた人ごとに、そのときに処理する
  await connection();

  const supabase = await createClient();
  // ログインしているかどうかを確かめる（ログインしていなければ data は null）
  const { data } = await supabase.auth.getClaims();

  // ログイン中は明るい背景と緑の帯、ログイン前は夜空の背景にして、ひと目で区別できるようにする
  if (data) {
    return (
      <main className="flex-1 bg-gradient-to-br from-sky-100 via-white to-amber-100 text-slate-800">
        <header className="flex flex-wrap items-center justify-between gap-3 bg-emerald-600 px-6 py-3 text-white">
          <p className="font-bold">✅ ログイン中：{data.claims.email}</p>
          <form action={signOut}>
            <button className="cursor-pointer rounded-lg border border-white px-4 py-1.5 text-sm">
              ログアウト
            </button>
          </form>
        </header>
        <div className="p-8 text-center">
          <h1 className="text-2xl font-bold">おかえりなさい</h1>
          <p className="mt-2">今日見た夢を記録してみましょう。</p>
          <Link
            href="/private"
            className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 font-bold text-white"
          >
            夢ジャーナルを開く
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 p-8 text-center text-slate-100">
      <h1 className="text-2xl font-bold">🌙 AI 夢占いジャーナル</h1>
      <p className="mt-2 text-slate-300">夢を記録すると、AIが深層心理を読み解きます。</p>
      <Link href="/login" className="mt-6 rounded-lg bg-white px-6 py-3 font-bold text-indigo-900">
        ログイン・新規登録
      </Link>
    </main>
  );
}
