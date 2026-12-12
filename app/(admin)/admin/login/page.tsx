import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdmin } from "@/lib/admin-auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createServer } from "@/lib/supabase/server";
import { logout } from "../actions";

export const metadata = { title: "Connexion" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const configured = isSupabaseConfigured();
  if (configured) {
    if (await getAdmin()) redirect("/admin");
  }
  let signedInStranger: string | null = null;
  if (configured) {
    const {
      data: { user },
    } = await (await createServer()).auth.getUser();
    signedInStranger = user?.email ?? null;
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-16">
      <div className="w-full max-w-md">
        <p className="eyebrow mb-3 text-center">{"// administration"}</p>
        <h1 className="mb-8 text-center text-3xl font-bold">
          Espace <span className="grad-text">privé</span>
        </h1>

        {!configured ? (
          <div role="alert" className="glass space-y-3 rounded-3xl p-8 text-sm leading-relaxed">
            <p className="flex items-center gap-2 font-semibold text-amber-300">
              <ShieldAlert size={18} /> Supabase n&apos;est pas encore configuré
            </p>
            <p className="text-muted">
              Renseignez <code className="chip">NEXT_PUBLIC_SUPABASE_URL</code> et <code className="chip">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> dans{" "}
              <code className="chip">.env.local</code> (ou dans les variables Vercel), puis redémarrez. Voir le README, étape « Supabase ».
            </p>
            <p className="text-muted">En attendant, le site public s&apos;affiche avec le contenu de votre CV (mode aperçu).</p>
          </div>
        ) : signedInStranger ? (
          <div role="alert" className="glass space-y-4 rounded-3xl p-8 text-sm">
            <p className="font-semibold text-amber-300">Ce compte n&apos;est pas administrateur.</p>
            <p className="text-muted">
              Vous êtes connecté·e en tant que {signedInStranger}, mais ce compte n&apos;est pas dans la liste des administrateurs (voir <code className="chip">supabase/make-admin.sql</code>).
            </p>
            <form action={logout}>
              <button className="btn btn-ghost w-full">Se déconnecter</button>
            </form>
          </div>
        ) : (
          <LoginForm />
        )}
        <p className="mt-6 text-center text-xs text-muted">Accès réservé. Aucune inscription publique.</p>
      </div>
    </main>
  );
}
