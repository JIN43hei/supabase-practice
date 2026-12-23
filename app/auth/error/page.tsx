import Link from "next/link";

// 確認メールのリンクからのログインに失敗したときに表示する画面（/auth/callback から移ってくる）
export default function AuthErrorPage() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">ログインできませんでした</h1>
      <p className="mt-2">確認メールのリンクからログインできませんでした。次のような原因が考えられます。</p>
      <ul className="mt-4 list-disc pl-6">
        <li>リンクの有効期限が切れている</li>
        <li>リンクをすでに一度使っている</li>
        <li>新規登録したときとは別のブラウザでリンクを開いた</li>
      </ul>
      <p className="mt-4">
        まずはログインをお試しください。ログインできない場合は、もう一度「新規登録」を押して、新しく届いたメールのリンクを同じブラウザで開いてください。
      </p>
      <div className="mt-4 flex items-center gap-4">
        <Link href="/login" className="rounded bg-blue-500 px-6 py-2 text-white">
          ログイン画面へ
        </Link>
        <Link href="/" className="text-blue-500 underline">
          トップへ戻る
        </Link>
      </div>
    </main>
  );
}
