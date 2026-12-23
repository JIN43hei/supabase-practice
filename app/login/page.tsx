import Link from "next/link";
import { signIn, signUp } from "@/app/actions";

// このページはURLの ?next= や ?message= を読むので、あらかじめ作っておかない
export const instant = false;

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ next?: string; message?: string }>;
}) {
    const { next, message } = await searchParams;

    // ログイン前だと分かるように、夜空の背景の中央にカードを置く
    return (
        <main className="flex flex-1 items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-slate-800 shadow-2xl">
                <p className="text-center text-sm text-slate-500">🌙 AI 夢占いジャーナル</p>
                <h1 className="mt-1 text-center text-2xl font-bold">ログイン</h1>
                <p className="mt-3 text-sm text-slate-600">
                    初めての人は「新規登録」、登録済みの人は「ログイン」を押してください。
                </p>
                {message && (
                    <p className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                        {message}
                    </p>
                )}
                <form>
                    {/* ログインの後に移る場所（会員ページから来たときは /private） */}
                    <input type="hidden" name="next" value={next ?? "/"} />
                    <input
                        type="email"
                        name="email"
                        required
                        className="mt-4 block w-full rounded-lg border border-slate-300 p-2.5"
                        placeholder="メールアドレス"
                    />
                    <input
                        type="password"
                        name="password"
                        required
                        minLength={6}
                        className="mt-2 block w-full rounded-lg border border-slate-300 p-2.5"
                        placeholder="パスワード（6文字以上）"
                    />
                    <button
                        formAction={signIn}
                        className="mt-4 w-full cursor-pointer rounded-lg bg-indigo-600 py-2.5 font-bold text-white hover:bg-indigo-500"
                    >
                        ログイン
                    </button>
                    <button
                        formAction={signUp}
                        className="mt-2 w-full cursor-pointer rounded-lg border border-indigo-600 py-2.5 text-indigo-600 hover:bg-indigo-50"
                    >
                        新規登録
                    </button>
                </form>
                <p className="mt-4 text-center text-sm">
                    <Link href="/" className="text-slate-500 underline">
                        トップへ戻る
                    </Link>
                </p>
            </div>
        </main>
    );
}
