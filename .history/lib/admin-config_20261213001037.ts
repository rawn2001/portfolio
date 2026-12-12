// Declarative description of every editable resource. The SAME config drives:
//  • the admin forms (what inputs to show),
//  • the server-side validation in app/(admin)/admin/actions.ts (never trust the browser).
import { CERT_KINDS, PROJECT_CATEGORIES } from "@/lib/types";
import type { Accept, UploadFolder } from "@/lib/files";

export type FieldType =
  | "text"
  | "textarea"
  | "lines" // one item per line (text[])
  | "tags" // comma-separated (text[])
  | "select"
  | "multiselect"
  | "date"
  | "bool"
  | "int"
  | "url"
  | "email"
  | "slug"
  | "image" // single storage path
  | "images" // several storage paths
  | "file" // single storage path (pdf or image)
  | "relation"; // uuid of another table

export interface Field {
  name: string; // column name (without _fr/_en when bilingual)
  label: string;
  type: FieldType;
  bilingual?: boolean;
  required?: boolean;
  max?: number;
  min?: number;
  rows?: number;
  help?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  folder?: UploadFolder;
  accept?: Accept;
  relation?: "skill_categories";
}

export interface Resource {
  key: string;
  table: string;
  singular: string;
  plural: string;
  pk: "id" | "key";
  /** columns displayed in the list */
  titleField: string; // base name; bilingual → uses _fr
  subtitleFields?: string[];
  fields: Field[];
  publishField?: "published" | "visible";
  sortable?: boolean;
  canCreate?: boolean;
  canDelete?: boolean;
  groupBy?: string; // reorder inside this column (skills → category_id)
  defaults?: Record<string, unknown>;
  description?: string;
}

const catOptions = PROJECT_CATEGORIES.map((c) => ({
  value: c,
  label: { ai: "Intelligence artificielle", "data-science": "Data Science", nlp: "NLP", "computer-vision": "Computer Vision", web: "Développement web", embedded: "Systèmes embarqués" }[c],
}));

const ICON_OPTIONS = [
  ["code", "Code"],
  ["chart", "Graphique"],
  ["brain", "Cerveau / IA"],
  ["eye", "Vision"],
  ["message", "Messages / NLP"],
  ["globe", "Web"],
  ["database", "Base de données"],
  ["wrench", "Outils"],
].map(([value, label]) => ({ value, label }));

export const RESOURCES: Record<string, Resource> = {
  projects: {
    key: "projects",
    table: "projects",
    singular: "projet",
    plural: "Projets",
    pk: "id",
    titleField: "name",
    subtitleFields: ["kind_fr"],
    publishField: "published",
    sortable: true,
    canCreate: true,
    canDelete: true,
    defaults: { published: true, categories: [], technologies: [], images: [] },
    description: "Ajoutez, modifiez, réordonnez ou masquez vos projets. Les liens GitHub / démo ne s'affichent que s'ils sont renseignés.",
    fields: [
      { name: "name", label: "Nom du projet", type: "text", required: true, max: 140 },
      { name: "slug", label: "Identifiant d'URL (slug)", type: "slug", required: true, max: 80, help: "Minuscules, chiffres et tirets : /fr/projects/mon-projet" },
      { name: "categories", label: "Catégories (filtres)", type: "multiselect", options: catOptions },
      { name: "kind", label: "Type de projet", type: "text", bilingual: true, max: 160, placeholder: "Projet académique – …" },
      { name: "status", label: "Statut", type: "text", bilingual: true, max: 60, placeholder: "En cours / Livré / Prototype…" },
      { name: "summary", label: "Description courte", type: "textarea", bilingual: true, required: true, max: 600, rows: 3 },
      { name: "problem", label: "Problème adressé", type: "textarea", bilingual: true, max: 1500, rows: 3 },
      { name: "solution", label: "Solution développée", type: "textarea", bilingual: true, max: 2000, rows: 4 },
      { name: "contribution", label: "Ma contribution", type: "textarea", bilingual: true, max: 2000, rows: 4 },
      { name: "highlights", label: "Points clés (un par ligne)", type: "lines", bilingual: true, max: 500 },
      { name: "technologies", label: "Technologies et outils (séparés par des virgules)", type: "tags" },
      { name: "github_url", label: "Lien GitHub", type: "url", help: "Laissez vide s'il n'y a pas de dépôt public." },
      { name: "demo_url", label: "Lien démo", type: "url", help: "Laissez vide s'il n'y a pas de démo en ligne." },
      { name: "cover_path", label: "Image de couverture", type: "image", folder: "projects", accept: "image" },
      { name: "images", label: "Captures d'écran / images", type: "images", folder: "projects", accept: "image" },
      { name: "video_path", label: "Vidéo (fichier MP4 / WebM, 50 Mo max.)", type: "file", folder: "projects", accept: "video", help: "Pour une vidéo plus lourde, mettez-la sur YouTube (non répertoriée) et collez le lien ci-dessous." },
      { name: "video_url", label: "Vidéo (lien YouTube ou Vimeo)", type: "url", help: "Ex. https://www.youtube.com/watch?v=… (affichée dans la page du projet)." },
    ],
  },
  experiences: {
    key: "experiences",
    table: "experiences",
    singular: "expérience",
    plural: "Expériences",
    pk: "id",
    titleField: "position",
    subtitleFields: ["company"],
    publishField: "published",
    sortable: true,
    canCreate: true,
    canDelete: true,
    defaults: { published: true, is_current: false, technologies: [] },
    description: "Expériences affichées dans la timeline (ordre d'affichage = ordre de la liste).",
    fields: [
      { name: "company", label: "Entreprise", type: "text", required: true, max: 120 },
      { name: "company_url", label: "Site de l'entreprise", type: "url" },
      { name: "position", label: "Poste", type: "text", bilingual: true, required: true, max: 200 },
      { name: "location", label: "Lieu", type: "text", max: 120 },
      { name: "start_date", label: "Date de début", type: "date", required: true },
      { name: "end_date", label: "Date de fin", type: "date", help: "Vide si le poste est en cours." },
      { name: "is_current", label: "Poste en cours", type: "bool" },
      { name: "summary", label: "Résumé", type: "textarea", bilingual: true, max: 800, rows: 3 },
      { name: "responsibilities", label: "Missions (une par ligne)", type: "lines", bilingual: true, max: 500 },
      { name: "achievements", label: "Résultats (un par ligne)", type: "lines", bilingual: true, max: 500, help: "Uniquement des résultats vérifiables." },
      { name: "technologies", label: "Technologies (séparées par des virgules)", type: "tags" },
    ],
  },
  skill_categories: {
    key: "skill_categories",
    table: "skill_categories",
    singular: "catégorie",
    plural: "Catégories de compétences",
    pk: "id",
    titleField: "name",
    subtitleFields: ["key"],
    publishField: "published",
    sortable: true,
    canCreate: true,
    canDelete: true,
    defaults: { published: true },
    description: "Supprimer une catégorie supprime aussi toutes ses compétences.",
    fields: [
      { name: "name", label: "Nom", type: "text", bilingual: true, required: true, max: 80 },
      { name: "key", label: "Identifiant", type: "slug", required: true, max: 40 },
      { name: "icon", label: "Icône", type: "select", options: ICON_OPTIONS },
    ],
  },
  skills: {
    key: "skills",
    table: "skills",
    singular: "compétence",
    plural: "Compétences",
    pk: "id",
    titleField: "name",
    subtitleFields: [],
    publishField: "published",
    sortable: true,
    canCreate: true,
    canDelete: true,
    groupBy: "category_id",
    defaults: { published: true },
    description: "Aucun pourcentage de maîtrise n'est affiché : uniquement vos technologies, organisées par catégorie.",
    fields: [
      { name: "name", label: "Nom", type: "text", required: true, max: 80 },
      { name: "category_id", label: "Catégorie", type: "relation", relation: "skill_categories", required: true },
      { name: "icon_slug", label: "Icône (slug simple-icons, optionnel)", type: "text", max: 40, placeholder: "python, react, docker…", help: "Voir simpleicons.org : le slug est le nom en minuscules. Vide = pas d'icône." },
    ],
  },
  education: {
    key: "education",
    table: "education",
    singular: "formation",
    plural: "Formation",
    pk: "id",
    titleField: "degree",
    subtitleFields: ["institution"],
    publishField: "published",
    sortable: true,
    canCreate: true,
    canDelete: true,
    defaults: { published: true, is_current: false },
    fields: [
      { name: "institution", label: "Établissement", type: "text", required: true, max: 160 },
      { name: "location", label: "Lieu", type: "text", max: 120 },
      { name: "degree", label: "Diplôme", type: "text", bilingual: true, required: true, max: 240 },
      { name: "start_year", label: "Année de début", type: "int", min: 1980, max: 2100 },
      { name: "end_year", label: "Année de fin", type: "int", min: 1980, max: 2100 },
      { name: "is_current", label: "En cours", type: "bool" },
      { name: "description", label: "Description", type: "textarea", bilingual: true, max: 800, rows: 3 },
    ],
  },
  certifications: {
    key: "certifications",
    table: "certifications",
    singular: "distinction",
    plural: "Certifications & distinctions",
    pk: "id",
    titleField: "title",
    subtitleFields: ["issuer"],
    publishField: "published",
    sortable: true,
    canCreate: true,
    canDelete: true,
    defaults: { published: true, kind: "certification" },
    description: "Aucun lien de vérification n'est ajouté automatiquement : joignez un fichier uniquement si vous en avez un.",
    fields: [
      {
        name: "kind",
        label: "Type",
        type: "select",
        required: true,
        options: CERT_KINDS.map((k) => ({ value: k, label: { certification: "Certification", award: "Prix / distinction", participation: "Participation" }[k] })),
      },
      { name: "title", label: "Titre", type: "text", bilingual: true, required: true, max: 240 },
      { name: "issuer", label: "Organisme", type: "text", max: 160 },
      { name: "year", label: "Année", type: "int", min: 1980, max: 2100 },
      { name: "description", label: "Description", type: "textarea", bilingual: true, max: 600, rows: 2 },
      { name: "file_path", label: "Certificat (image ou PDF)", type: "file", folder: "certs", accept: "image-pdf" },
    ],
  },
  languages: {
    key: "languages",
    table: "languages",
    singular: "langue",
    plural: "Langues parlées",
    pk: "id",
    titleField: "name",
    subtitleFields: ["level_fr"],
    publishField: "published",
    sortable: true,
    canCreate: true,
    canDelete: true,
    defaults: { published: true },
    fields: [
      { name: "name", label: "Langue", type: "text", bilingual: true, required: true, max: 60 },
      { name: "level", label: "Niveau", type: "text", bilingual: true, required: true, max: 60 },
    ],
  },
  site_sections: {
    key: "site_sections",
    table: "site_sections",
    singular: "section",
    plural: "Sections du site",
    pk: "key",
    titleField: "title",
    subtitleFields: ["key"],
    publishField: "visible",
    sortable: true,
    canCreate: false,
    canDelete: false,
    description: "Titres, descriptions, ordre et visibilité des sections de la page d'accueil.",
    fields: [
      { name: "eyebrow", label: "Petit titre (sur-titre)", type: "text", bilingual: true, max: 60 },
      { name: "title", label: "Titre", type: "text", bilingual: true, required: true, max: 200 },
      { name: "subtitle", label: "Sous-titre / description", type: "textarea", bilingual: true, max: 500, rows: 3 },
    ],
  },
};

/** The single profile row (id = 1) */
export const PROFILE_RESOURCE: Resource = {
  key: "profile",
  table: "profile",
  pk: "id",
  singular: "profil",
  plural: "Profil",
  titleField: "full_name",
  canCreate: false,
  canDelete: false,
  fields: [
    { name: "full_name", label: "Nom complet", type: "text", required: true, max: 120 },
    { name: "title", label: "Titre professionnel", type: "text", bilingual: true, required: true, max: 200 },
    { name: "headline", label: "Accroche (hero)", type: "text", bilingual: true, max: 200 },
    { name: "intro", label: "Introduction courte (hero)", type: "textarea", bilingual: true, max: 1200, rows: 3 },
    { name: "roles", label: "Rôles animés (un par ligne)", type: "lines", bilingual: true, max: 60 },
    { name: "highlights", label: "Chiffres clés : « valeur|libellé », un par ligne (4 max.)", type: "lines", bilingual: true, max: 100, help: "Ex. : 4|projets d'IA de bout en bout — uniquement des chiffres vrais." },
    { name: "about", label: "À propos (séparez les paragraphes par une ligne vide)", type: "textarea", bilingual: true, max: 6000, rows: 10 },
    { name: "objective", label: "Objectif professionnel", type: "textarea", bilingual: true, max: 600, rows: 3 },
    { name: "email", label: "Email de contact affiché", type: "email", required: true, max: 254, help: "Affiché sur le site. L'adresse qui REÇOIT les notifications se règle dans CONTACT_TO_EMAIL." },
    { name: "phone", label: "Téléphone", type: "text", max: 40 },
    { name: "location", label: "Localisation", type: "text", bilingual: true, max: 120 },
    { name: "linkedin_url", label: "LinkedIn", type: "url" },
    { name: "github_url", label: "GitHub", type: "url" },
    { name: "photo_path", label: "Photo de profil", type: "image", folder: "profile", accept: "image", help: "Vide = photo par défaut du site." },
    { name: "cv_path", label: "CV (PDF)", type: "file", folder: "cv", accept: "pdf", help: "Vide = CV par défaut fourni avec le site. Le bouton « Télécharger mon CV » pointe toujours vers ce fichier." },
  ],
};

export const ALL_RESOURCES: Record<string, Resource> = { ...RESOURCES, profile: PROFILE_RESOURCE };

export const NAV_RESOURCES = ["projects", "experiences", "skill_categories", "skills", "education", "certifications", "languages", "site_sections"] as const;

/** Column names (incl. _fr/_en expansion) of a field */
export function columnsOf(f: Field): string[] {
  return f.bilingual ? [`${f.name}_fr`, `${f.name}_en`] : [f.name];
}

/** URL segment → resource key (/admin/<segment>) */
export const ADMIN_ROUTES: Record<string, string> = {
  projects: "projects",
  experiences: "experiences",
  "skill-categories": "skill_categories",
  skills: "skills",
  education: "education",
  certifications: "certifications",
  languages: "languages",
  sections: "site_sections",
};
export function routeOf(key: string): string {
  return Object.entries(ADMIN_ROUTES).find(([, v]) => v === key)?.[0] ?? key;
}
