import { notFound } from "next/navigation";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { ADMIN_ROUTES, RESOURCES } from "@/lib/admin-config";
import { requireAdmin } from "@/lib/admin-auth";

export async function generateMetadata({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const res = RESOURCES[ADMIN_ROUTES[resource]];
  return { title: res?.plural ?? "Admin" };
}

export default async function ResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const key = ADMIN_ROUTES[resource];
  const res = key ? RESOURCES[key] : undefined;
  if (!res) notFound();
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase.from(res.table).select("*").order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as Record<string, unknown>[];

  let relations: Record<string, { value: string; label: string }[]> | undefined;
  let groups: { id: string; label: string }[] | undefined;
  if (res.key === "skills") {
    const { data: cats } = await supabase.from("skill_categories").select("id,name_fr").order("sort_order");
    const opts = (cats ?? []).map((c) => ({ value: c.id as string, label: c.name_fr as string }));
    relations = { skill_categories: opts };
    groups = opts.map((o) => ({ id: o.value, label: o.label }));
  }
  return <ResourceManager resourceKey={res.key} rows={rows} relations={relations} groups={groups} />;
}
