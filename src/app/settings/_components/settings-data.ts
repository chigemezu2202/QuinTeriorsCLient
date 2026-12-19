import { useOne, type HttpError } from "@refinedev/core";
import { z } from "zod";

export const fields = {
  site_name: { label: "Site name", max: 255 },
  tagline: { label: "Tagline", max: 255 },
  headline: { label: "Headline", max: 255 },
  sub_headline: { label: "Subheadline", max: 255 },
  phone: { label: "Phone", max: 20 },
  whatsapp: { label: "WhatsApp", max: 20 },
  email: { label: "Email", max: 255 },
  address: { label: "Street address", max: null },
  city: { label: "City", max: 100 },
  state: { label: "State", max: 100 },
  country: { label: "Country", max: 100 },
  facebook_url: { label: "Facebook", max: null },
  tiktok_url: { label: "TikTok", max: null },
  business_hours_weekdays: { label: "Monday to Friday", max: 100 },
  business_hours_saturday: { label: "Saturday", max: 100 },
};

export type FieldName = keyof typeof fields;
export type SettingsValues = Record<FieldName, string>;
export type Settings = {
  id: number;
  created_at?: string | null;
  updated_at?: string | null;
} & Record<FieldName, string | null>;

export function useSettings(editing = false) {
  return useOne<Settings>({
    resource: "settings",
    id: "current",
    queryOptions: { retry: false, refetchOnWindowFocus: !editing },
    errorNotification: false,
  });
}

export function settingsError(error?: HttpError) {
  const status = error?.response?.status ?? error?.statusCode;
  if (!status) return "Could not reach the server. Check your connection and try again.";
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have permission to update settings.";
  if (status === 404) return "No settings record was found. The site must be initialized on the server before you can edit it.";
  if (status === 413) return "These changes are too large to save. Shorten the address or social links and try again.";
  if (status === 422) return "Check your entries and try again.";
  return "The server could not complete your request. Please try again.";
}

export function socialLink(value: string) {
  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) return url.href;
  } catch {
    return undefined;
  }
}

export function validateField(name: FieldName, value: string) {
  const { label, max } = fields[name];
  if (!value) return name === "site_name" ? "Enter the site name." : true;
  if (max && value.length > max) return `Use ${max} characters or fewer.`;
  if (!max && new TextEncoder().encode(value).length > 65535) return `${label} is too long.`;
  if (name === "email" && !z.string().email().safeParse(value).success) return "Enter a valid email address.";
  if ((name === "facebook_url" || name === "tiktok_url") && !socialLink(value)) {
    return "Enter a complete HTTP or HTTPS link.";
  }
  return true;
}
