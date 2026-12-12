"use client";
import { useRouter } from "next/navigation";
import { PROFILE_RESOURCE } from "@/lib/admin-config";
import { RecordForm } from "./RecordForm";

export function ProfileEditor({ row }: { row: Record<string, unknown> }) {
  const router = useRouter();
  return <RecordForm resource={PROFILE_RESOURCE} row={row} onSaved={() => router.refresh()} submitLabel="Enregistrer le profil" />;
}
