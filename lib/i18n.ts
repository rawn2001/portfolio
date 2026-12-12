// Static UI strings, written by hand in both languages (no runtime machine translation).
// Editable portfolio content (titles, descriptions, projects…) lives in the database instead.
import type { Lang, ProjectCategory, SectionKey } from "@/lib/types";

export interface Dict {
  skip: string;
  nav: Record<SectionKey, string>;
  home: string;
  theme: { toDark: string; toLight: string };
  language: string;
  menu: string;
  hero: {
    available: string;
    ctaProjects: string;
    ctaCv: string;
    ctaContact: string;
    scroll: string;
    photoAlt: string;
  };
  about: { objective: string; languages: string; highlights: string };
  experience: { present: string; responsibilities: string; achievements: string; technologies: string; more: string; less: string };
  projects: {
    all: string;
    viewProject: string;
    back: string;
    problem: string;
    solution: string;
    contribution: string;
    highlights: string;
    technologies: string;
    links: string;
    github: string;
    demo: string;
    noLinks: string;
    gallery: string;
    empty: string;
    emptyFilter: string;
    status: string;
    others: string;
  };
  categories: Record<ProjectCategory, string>;
  skills: { empty: string };
  certifications: { certification: string; award: string; participation: string; viewFile: string };
  contact: {
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    github: string;
    formTitle: string;
    name: string;
    emailField: string;
    company: string;
    optional: string;
    subject: string;
    message: string;
    send: string;
    sending: string;
    success: string;
    successSaved: string;
    again: string;
    errorGeneric: string;
    errorNetwork: string;
    errorRate: string;
    errorTooFast: string;
    errorUnavailable: string;
    required: string;
    invalidEmail: string;
    invalid: string;
    tooShort: string;
    tooLong: string;
    privacy: string;
    captcha: string;
  };
  footer: { rights: string; built: string; top: string };
  notFound: { title: string; text: string; cta: string };
}

export const dictionaries: Record<Lang, Dict> = {
  fr: {
    skip: "Aller au contenu",
    nav: {
      about: "À propos",
      experience: "Expérience",
      projects: "Projets",
      skills: "Compétences",
      education: "Formation",
      certifications: "Distinctions",
      contact: "Contact",
    },
    home: "Accueil",
    theme: { toDark: "Passer au thème sombre", toLight: "Passer au thème clair" },
    language: "Langue",
    menu: "Menu",
    hero: {
      available: "Disponible pour un stage PFE · février 2027",
      ctaProjects: "Découvrir mes projets",
      ctaCv: "Télécharger mon CV",
      ctaContact: "Me contacter",
      scroll: "Défiler",
      photoAlt: "Portrait de Raounek Akremi",
    },
    about: { objective: "Objectif professionnel", languages: "Langues", highlights: "En chiffres" },
    experience: {
      present: "Aujourd'hui",
      responsibilities: "Missions",
      achievements: "Résultats",
      technologies: "Technologies",
      more: "Voir le détail",
      less: "Réduire",
    },
    projects: {
      all: "Tous",
      viewProject: "Voir le projet",
      back: "Retour aux projets",
      problem: "Problème adressé",
      solution: "Solution développée",
      contribution: "Ma contribution",
      highlights: "Points clés",
      technologies: "Technologies & outils",
      links: "Liens",
      github: "Code source (GitHub)",
      demo: "Démo en ligne",
      noLinks: "Pas de lien public pour le moment.",
      gallery: "Aperçus",
      empty: "Aucun projet publié pour le moment.",
      emptyFilter: "Aucun projet dans cette catégorie.",
      status: "Statut",
      others: "Autres projets",
    },
    categories: {
      ai: "Intelligence artificielle",
      "data-science": "Data Science",
      nlp: "NLP",
      "computer-vision": "Computer Vision",
      web: "Développement web",
      embedded: "Systèmes embarqués",
    },
    skills: { empty: "Aucune compétence publiée." },
    certifications: {
      certification: "Certifications",
      award: "Prix & distinctions",
      participation: "Participations",
      viewFile: "Voir le document",
    },
    contact: {
      email: "Email",
      phone: "Téléphone",
      location: "Localisation",
      linkedin: "LinkedIn",
      github: "GitHub",
      formTitle: "Envoyez-moi un message",
      name: "Nom complet",
      emailField: "Email",
      company: "Entreprise",
      optional: "optionnel",
      subject: "Sujet",
      message: "Message",
      send: "Envoyer le message",
      sending: "Envoi en cours…",
      success: "Merci ! Votre message a bien été envoyé. Je vous répondrai rapidement.",
      successSaved:
        "Merci ! Votre message a bien été enregistré. Je le lirai et vous répondrai rapidement.",
      again: "Envoyer un autre message",
      errorGeneric: "Une erreur est survenue. Votre message n'a pas été envoyé : réessayez ou écrivez-moi directement par email.",
      errorNetwork: "Connexion impossible. Vérifiez votre réseau puis réessayez.",
      errorRate: "Trop de messages envoyés récemment. Réessayez un peu plus tard.",
      errorTooFast: "Envoi trop rapide : patientez quelques secondes puis réessayez.",
      errorUnavailable:
        "Le formulaire est momentanément indisponible. Merci de m'écrire directement par email.",
      required: "Ce champ est obligatoire.",
      invalidEmail: "Adresse email invalide.",
      invalid: "Valeur invalide.",
      tooShort: "Trop court.",
      tooLong: "Trop long.",
      privacy: "Vos informations servent uniquement à vous répondre.",
      captcha: "Merci de valider la vérification anti-spam.",
    },
    footer: {
      rights: "Tous droits réservés.",
      built: "Conçu et développé avec Next.js & Supabase à Monastir, Tunisie.",
      top: "Retour en haut",
    },
    notFound: {
      title: "Page introuvable",
      text: "Cette page n'existe pas ou n'est plus publiée.",
      cta: "Retour à l'accueil",
    },
  },
  en: {
    skip: "Skip to content",
    nav: {
      about: "About",
      experience: "Experience",
      projects: "Projects",
      skills: "Skills",
      education: "Education",
      certifications: "Achievements",
      contact: "Contact",
    },
    home: "Home",
    theme: { toDark: "Switch to dark theme", toLight: "Switch to light theme" },
    language: "Language",
    menu: "Menu",
    hero: {
      available: "Available for a PFE internship · February 2027",
      ctaProjects: "Explore my projects",
      ctaCv: "Download my CV",
      ctaContact: "Contact me",
      scroll: "Scroll",
      photoAlt: "Portrait of Raounek Akremi",
    },
    about: { objective: "Professional objective", languages: "Languages", highlights: "At a glance" },
    experience: {
      present: "Present",
      responsibilities: "Responsibilities",
      achievements: "Achievements",
      technologies: "Technologies",
      more: "Show details",
      less: "Collapse",
    },
    projects: {
      all: "All",
      viewProject: "View project",
      back: "Back to projects",
      problem: "Problem addressed",
      solution: "Solution developed",
      contribution: "My contribution",
      highlights: "Key points",
      technologies: "Technologies & tools",
      links: "Links",
      github: "Source code (GitHub)",
      demo: "Live demo",
      noLinks: "No public link for now.",
      gallery: "Previews",
      empty: "No project published yet.",
      emptyFilter: "No project in this category.",
      status: "Status",
      others: "More projects",
    },
    categories: {
      ai: "Artificial Intelligence",
      "data-science": "Data Science",
      nlp: "NLP",
      "computer-vision": "Computer Vision",
      web: "Web Development",
      embedded: "Embedded Systems",
    },
    skills: { empty: "No skill published." },
    certifications: {
      certification: "Certifications",
      award: "Awards",
      participation: "Participations",
      viewFile: "View document",
    },
    contact: {
      email: "Email",
      phone: "Phone",
      location: "Location",
      linkedin: "LinkedIn",
      github: "GitHub",
      formTitle: "Send me a message",
      name: "Full name",
      emailField: "Email",
      company: "Company",
      optional: "optional",
      subject: "Subject",
      message: "Message",
      send: "Send message",
      sending: "Sending…",
      success: "Thank you! Your message was sent. I will get back to you shortly.",
      successSaved: "Thank you! Your message was received. I will read it and get back to you shortly.",
      again: "Send another message",
      errorGeneric: "Something went wrong. Your message was not sent: please retry or email me directly.",
      errorNetwork: "Connection failed. Check your network and try again.",
      errorRate: "Too many messages sent recently. Please try again later.",
      errorTooFast: "Submitted too quickly: wait a few seconds and try again.",
      errorUnavailable: "The form is temporarily unavailable. Please email me directly.",
      required: "This field is required.",
      invalidEmail: "Invalid email address.",
      invalid: "Invalid value.",
      tooShort: "Too short.",
      tooLong: "Too long.",
      privacy: "Your details are only used to reply to you.",
      captcha: "Please complete the anti-spam check.",
    },
    footer: {
      rights: "All rights reserved.",
      built: "Designed and built with Next.js & Supabase in Monastir, Tunisia.",
      top: "Back to top",
    },
    notFound: {
      title: "Page not found",
      text: "This page does not exist or is no longer published.",
      cta: "Back to home",
    },
  },
};

export function dict(lang: Lang): Dict {
  return dictionaries[lang];
}
