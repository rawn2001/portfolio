import { ProfileEditor } from "@/components/admin/ProfileEditor";
import { requireAdmin } from "@/lib/admin-auth";
import * as seed from "@/seed/data";

export const metadata = { title: "Profil & contact" };

export default async function ProfilePage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("profile").select("*").eq("id", 1).maybeSingle();
  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Profil &amp; contact</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Introduction, titre, coordonnées, réseaux sociaux, photo et CV. Chaque texte se gère séparément en français et en anglais.
        </p>
      </header>
      {data ? (
        <ProfileEditor row={data} />
      ) : (
        <p role="alert" className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-5 text-sm text-amber-100">
          Le profil n&apos;existe pas encore en base. Exécutez <code className="chip">supabase/seed.sql</code> dans l&apos;éditeur SQL de Supabase (il crée le profil à partir de votre CV : {seed.profile.full_name}).
        </p>
      )}
    </div>
  );
}
