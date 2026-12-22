import { z } from "zod";
import { optionalUploadUrl } from "@/lib/upload-url";
import { externalWebsite, socialLinkField } from "@/lib/external-url";
import type { ValidationMsg } from "@/i18n/server-messages";

function usernameSchema(v: ValidationMsg) {
  return z
    .string()
    .trim()
    .toLowerCase()
    .min(3, v("usernameMin"))
    .max(20, v("usernameMax"))
    .regex(/^[a-z0-9_]+$/, v("usernameFormat"));
}

export function profileSchema(v: ValidationMsg) {
  return z.object({
    name: z.string().trim().min(2, v("nameMin")).max(60),
    username: usernameSchema(v),
    headline: z.string().trim().max(80).optional().or(z.literal("")),
    bio: z.string().trim().max(600).optional().or(z.literal("")),
    avatarUrl: optionalUploadUrl(v),
    bannerUrl: optionalUploadUrl(v),
    skills: z.array(z.string().trim().min(1).max(30)).max(20).default([]),
    interests: z.array(z.string().trim().min(1).max(30)).max(20).default([]),
    faculty: z.string().trim().max(80).optional().or(z.literal("")),
    major: z.string().trim().max(80).optional().or(z.literal("")),
    year: z.coerce.number().int().min(1).max(8).optional().nullable(),
    openToCollab: z.boolean().default(true),
    lookingFor: z.string().trim().max(160).optional().or(z.literal("")),
    emailOnCollab: z.boolean().default(true),
    emailOnInterest: z.boolean().default(true),
    emailDigest: z.boolean().default(false),
    links: z
      .object({
        website: externalWebsite(v),
        github: socialLinkField(v),
        instagram: socialLinkField(v),
        behance: socialLinkField(v),
        linkedin: socialLinkField(v),
      })
      .partial()
      .optional(),
  });
}

export function onboardingSchema(v: ValidationMsg) {
  return profileSchema(v).pick({
    name: true,
    username: true,
    headline: true,
    avatarUrl: true,
    skills: true,
    interests: true,
    lookingFor: true,
  });
}
