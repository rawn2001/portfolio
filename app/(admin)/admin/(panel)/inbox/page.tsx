import { Suspense } from "react";
import { Inbox } from "@/components/admin/Inbox";
import { requireAdmin } from "@/lib/admin-auth";
import type { ContactMessage } from "@/lib/types";

export const metadata = { title: "Messages" };

export default async function InboxPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("messages")
    .select("id,created_at,name,email,company,subject,message,is_read,lang,email_status,email_error")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);
  return (
    <Suspense>
      <Inbox messages={(data ?? []) as ContactMessage[]} />
    </Suspense>
  );
}
