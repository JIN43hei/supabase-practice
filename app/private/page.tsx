import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { signOut } from "@/app/actions";
import DreamJournalClient, { Dream } from "./DreamJournalClient";

export const instant = false;

export default async function PrivatePage() {
  await connection();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data) {
    redirect("/login?next=/private");
  }

  // ログイン中のユーザーの夢一覧を新しい順に取得
  const { data: dreams } = await supabase
    .from("dreams")
    .select("id, content, mood, analysis, symbols, created_at")
    .eq("user_id", data.claims.sub)
    .order("created_at", { ascending: false });

  return (
    <DreamJournalClient
      dreams={(dreams as Dream[]) || []}
      userEmail={data.claims.email ?? ""}
      signOutAction={signOut}
    />
  );
}
