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
    // ホームに表示するまとめ用に、自分の夢を新しい順に取得する
    const { data: dreams, error } = await supabase
      .from("dreams")
      .select("id, content, mood, symbols, created_at")
      .eq("user_id", data.claims.sub)
      .order("created_at", { ascending: false });

    // よく出るシンボル（多い順に5つ）
    const counts = new Map<string, number>();
    for (const dream of dreams ?? []) {
      for (const symbol of (dream.symbols ?? []) as string[]) {
        counts.set(symbol, (counts.get(symbol) ?? 0) + 1);
      }
    }
    const topSymbols = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5);

    // サーバーの場所に関係なく、日本の日付で表示する
    const formatDate = (value: string) =>
      new Date(value).toLocaleDateString("ja-JP", {
        timeZone: "Asia/Tokyo",
        month: "long",
        day: "numeric",
      });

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
        <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
          <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-center text-white shadow-lg">
            <p className="text-4xl">🌙</p>
            <h1 className="mt-2 text-2xl font-bold">おかえりなさい</h1>
            <p className="mt-2 text-indigo-100">今日はどんな夢を見ましたか？</p>
            <Link
              href="/private"
              className="mt-6 inline-block rounded-lg bg-white px-6 py-3 font-bold text-indigo-700"
            >
              ✨ 夢を記録する
            </Link>
          </section>

          {error ? (
            <p className="rounded-2xl bg-white p-5 text-center shadow">
              夢の記録を読み込めませんでした。時間をおいて開き直してください。
            </p>
          ) : dreams.length === 0 ? (
            <p className="rounded-2xl bg-white p-5 text-center shadow">
              まだ記録がありません。最初の夢を記録すると、ここにまとめが表示されます。
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white p-5 text-center shadow">
                  <p className="text-sm text-slate-500">📖 記録した夢</p>
                  <p className="mt-1 text-3xl font-bold text-indigo-700">{dreams.length}件</p>
                </div>
                <div className="rounded-2xl bg-white p-5 text-center shadow">
                  <p className="text-sm text-slate-500">🗓️ 最後の記録</p>
                  <p className="mt-1 text-2xl font-bold text-indigo-700">
                    {formatDate(dreams[0].created_at)}
                  </p>
                </div>
              </div>

              {topSymbols.length > 0 && (
                <section className="rounded-2xl bg-white p-5 shadow">
                  <h2 className="font-bold">🔑 よく出るシンボル</h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {topSymbols.map(([symbol, count]) => (
                      <li key={symbol} className="rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-800">
                        {symbol}（{count}回）
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="rounded-2xl bg-white p-5 shadow">
                <h2 className="font-bold">🕰️ 最近の夢</h2>
                <ul className="mt-2 divide-y divide-slate-100">
                  {dreams.slice(0, 3).map((dream) => (
                    <li key={dream.id} className="py-3">
                      <p className="text-xs text-slate-500">
                        {formatDate(dream.created_at)} ・ {dream.mood}
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm">{dream.content}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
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
