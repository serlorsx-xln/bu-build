import { LEGACY_ROLE_TO_SLUG, ROLE_SLUGS, type RoleSlug } from "@/lib/constants";

export function roleSlug(raw: string): RoleSlug | null {
  const trimmed = raw.trim();
  if ((ROLE_SLUGS as readonly string[]).includes(trimmed)) {
    return trimmed as RoleSlug;
  }
  return LEGACY_ROLE_TO_SLUG[trimmed] ?? null;
}

/** Resolve a stored role string to an i18n key under `project.roles.*`. */
export function roleTranslationKey(raw: string): string | null {
  const slug = roleSlug(raw);
  return slug;
}

/**
 * Free-text skills people actually type, mapped to the roles projects ask for.
 * Keeps matching useful when a profile says "Figma" and a project wants a
 * "designer". Keys are lowercase; matched as whole words or prefixes.
 */
const SKILL_HINTS: Record<RoleSlug, string[]> = {
  developer: [
    "dev", "developer", "programming", "programmer", "coding", "code", "software",
    "frontend", "front-end", "backend", "back-end", "fullstack", "full-stack",
    "web", "app", "mobile", "react", "next", "vue", "angular", "node", "python",
    "java", "javascript", "typescript", "flutter", "swift", "kotlin", "unity",
    "ai", "ml", "data", "devops", "นักพัฒนา", "เขียนโปรแกรม", "โปรแกรมเมอร์",
  ],
  designer: [
    "design", "designer", "ui", "ux", "ui/ux", "figma", "graphic", "branding",
    "illustration", "illustrator", "photoshop", "motion", "3d", "blender",
    "product design", "ออกแบบ", "ดีไซน์", "กราฟิก",
  ],
  marketer: [
    "marketing", "marketer", "social", "social media", "content", "seo", "ads",
    "growth", "pr", "community", "การตลาด", "คอนเทนต์",
  ],
  cofounder: ["cofounder", "co-founder", "founder", "business", "startup", "ผู้ก่อตั้ง"],
  actor: ["actor", "actress", "acting", "drama", "theatre", "theater", "นักแสดง", "การแสดง"],
  editor: [
    "editor", "editing", "video", "video editing", "premiere", "final cut",
    "davinci", "after effects", "ตัดต่อ",
  ],
  tester: ["tester", "testing", "qa", "quality", "ทดสอบ"],
  teammate: ["teammate", "team", "volunteer", "อาสา"],
  musician: [
    "music", "musician", "producer music", "guitar", "piano", "drums", "vocal",
    "singer", "composer", "sound", "audio", "ดนตรี", "นักดนตรี", "เสียง",
  ],
  photographer: ["photo", "photography", "photographer", "camera", "lightroom", "ถ่ายภาพ", "ช่างภาพ"],
  writer: ["writer", "writing", "copywriting", "copywriter", "script", "screenwriting", "journalism", "เขียน"],
  producer: ["producer", "production", "project management", "pm", "organizer", "event", "โปรดิวเซอร์"],
  researcher: ["research", "researcher", "analysis", "analyst", "survey", "วิจัย"],
  mentor: ["mentor", "coach", "advisor", "teaching", "tutor", "ที่ปรึกษา"],
};

/** Every role a skill string implies (its own slug included). */
export function rolesForSkill(raw: string): RoleSlug[] {
  const direct = roleSlug(raw);
  const value = raw.trim().toLowerCase();
  const out = new Set<RoleSlug>(direct ? [direct] : []);
  if (!value) return [...out];
  for (const [role, hints] of Object.entries(SKILL_HINTS) as [RoleSlug, string[]][]) {
    for (const hint of hints) {
      if (value === hint || value.startsWith(`${hint} `) || value.endsWith(` ${hint}`) || value.includes(` ${hint} `)) {
        out.add(role);
        break;
      }
    }
  }
  return [...out];
}

/** Role slugs implied by a whole skill list, deduplicated. */
export function rolesForSkills(skills: string[]): RoleSlug[] {
  const out = new Set<RoleSlug>();
  for (const s of skills) for (const r of rolesForSkill(s)) out.add(r);
  return [...out];
}

/** Split a stored skills array into role slugs and free-form skills. */
export function splitSkills(skills: string[]) {
  const roles = skills.filter((s) => roleSlug(s));
  const other = skills.filter((s) => !roleSlug(s));
  return { roles, other };
}
