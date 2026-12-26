import type { IconName } from "@/components/ui/Icon";
import { subjectSlug } from "@/lib/routes";

export interface SubjectAssetMeta {
  slug: string;
  name: string;
  illustration: string;
  icon: IconName;
  motif: string;
  accentLabel: string;
}

/**
 * Canonical mapping from every verified Nutshell subject (including Geologyy) to its locally stored
 * SVG illustration in `public/subjects/`.
 */
export const SUBJECT_ASSET_MAP: Record<string, SubjectAssetMeta> = {
  mathematics: {
    slug: "mathematics",
    name: "Mathematics",
    illustration: "/subjects/maths.jpg",
    icon: "calculator",
    motif: "Definite integral Riemann partitions, tangent extremum, and unit-circle geometry",
    accentLabel: "Calculus & Analysis",
  },
  physics: {
    slug: "physics",
    name: "Physics",
    illustration: "/subjects/physics.jpg",
    icon: "bolt",
    motif: "Inclined-plane free-body force resolution and harmonic wave propagation",
    accentLabel: "Forces & Fields",
  },
  chemistry: {
    slug: "chemistry",
    name: "Chemistry",
    illustration: "/subjects/chemistry.jpg",
    icon: "flask",
    motif: "Arrhenius activation-energy barrier, catalytic pathway, and aromatic ring structure",
    accentLabel: "Kinetics & Structure",
  },
  biology: {
    slug: "biology",
    name: "Biology",
    illustration: "/subjects/biology.jpg",
    icon: "sun",
    motif: "Fluid mosaic phospholipid bilayer and transmembrane ion channel transport",
    accentLabel: "Cellular Systems",
  },
  mechanics: {
    slug: "mechanics",
    name: "Mechanics",
    illustration: "/subjects/mechanics.jpg",
    icon: "chip",
    motif: "Parabolic projectile trajectory, apex velocity vector, and pulley equilibrium",
    accentLabel: "Work, Energy & Motion",
  },
  english: {
    slug: "english",
    name: "English",
    illustration: "/subjects/english.jpg",
    icon: "language",
    motif: "Classical folio spread, drop-cap typography, and rhetorical triad",
    accentLabel: "Rhetoric & Literature",
  },
  arabic: {
    slug: "arabic",
    name: "Arabic",
    illustration: "/subjects/arabic.jpg",
    icon: "bookOpen",
    motif: "Classical octagram proportion grid and calligraphic nuqta curvature",
    accentLabel: "Classical & Modern Arabic",
  },
  french: {
    slug: "french",
    name: "French",
    illustration: "/subjects/french.jpg",
    icon: "flag",
    motif: "Structural perspective arch, compass symmetry, and phonetic dialogue",
    accentLabel: "Language & Expression",
  },
  german: {
    slug: "german",
    name: "German",
    illustration: "/subjects/german.jpg",
    icon: "library",
    motif: "Geometric structural composition and hierarchical syntax tree",
    accentLabel: "Grammar & Composition",
  },
  "islamic-religion": {
    slug: "islamic-religion",
    name: "Islamic Religion",
    illustration: "/subjects/islamic-religion.jpg",
    icon: "moon",
    motif: "Eight-fold geometric rosette and crescent astrolabe symmetry",
    accentLabel: "Jurisprudence & Ethics",
  },
  "christian-religion": {
    slug: "christian-religion",
    name: "Christian Religion",
    illustration: "/subjects/christian-religion.jpg",
    icon: "cross",
    motif: "Rose-window radial tracery and manuscript arch proportion",
    accentLabel: "Theology & Ethics",
  },
  geology: {
    slug: "geology",
    name: "Geology",
    illustration: "/subjects/geology.jpg",
    icon: "compass",
    motif: "Cartographic meridian projection and topographic elevation contours",
    accentLabel: "Earth Systems & Cartography",
  },
};

export function getSubjectAsset(nameOrSlug: string): SubjectAssetMeta {
  const slug = subjectSlug(nameOrSlug);
  return (
    SUBJECT_ASSET_MAP[slug] ?? {
      slug,
      name: nameOrSlug,
      illustration: "/subjects/physics.jpg",
      icon: "bookOpen",
      motif: "Structured academic study motif",
      accentLabel: "Curriculum Module",
    }
  );
}
