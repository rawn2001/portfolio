import { MediaManager, type MediaFile } from "@/components/admin/MediaManager";
import { requireAdmin } from "@/lib/admin-auth";
import { STORAGE_BUCKET } from "@/lib/env";
import { UPLOAD_FOLDERS } from "@/lib/files";

export const metadata = { title: "Images & fichiers" };

export default async function MediaPage() {
  const { supabase } = await requireAdmin();

  // which stored files are referenced by the content?
  const used = new Set<string>();
  const [profile, projects, certs] = await Promise.all([
    supabase.from("profile").select("photo_path,cv_path").eq("id", 1).maybeSingle(),
    supabase.from("projects").select("cover_path,images,video_path"),
    supabase.from("certifications").select("file_path"),
  ]);
  [profile.data?.photo_path, profile.data?.cv_path].forEach((p) => p && used.add(p));
  projects.data?.forEach((p) => {
    if (p.cover_path) used.add(p.cover_path);
    if (p.video_path) used.add(p.video_path);
    (p.images ?? []).forEach((i: string) => used.add(i));
  });
  certs.data?.forEach((c) => c.file_path && used.add(c.file_path));

  const files: MediaFile[] = [];
  for (const folder of UPLOAD_FOLDERS) {
    const { data } = await supabase.storage.from(STORAGE_BUCKET).list(folder, { limit: 200, sortBy: { column: "created_at", order: "desc" } });
    for (const o of data ?? []) {
      if (!o.id) continue; // sub-folder placeholder
      const path = `${folder}/${o.name}`;
      files.push({ path, name: o.name, size: Number((o.metadata as { size?: number } | null)?.size ?? 0), used: used.has(path) });
    }
  }
  return <MediaManager files={files} />;
}
