"use client";

import {
  ArrowUpRight, Clock3, Globe2, Link2, Mail, MapPin, MessageCircle, Pencil, Phone,
  RefreshCw, UserRound, type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { WorkspaceBanner, bannerAction, bannerOutline } from "@/components/refine-ui/layout/workspace-banner";
import { RecordLoadError, RecordPanel, RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type Settings, settingsError, socialLink, useSettings } from "./_components/settings-data";

function Detail({ label, value, href, icon: Icon, external }: {
  label: string;
  value: string | null;
  href?: string;
  icon?: LucideIcon;
  external?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {Icon && (
        <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
          <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.7} />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <dt className="mb-1 text-xs text-muted-foreground">{label}</dt>
        <dd className="text-sm wrap-anywhere">
          {href ? (
            <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}
              className="group flex items-center justify-between gap-2 hover:underline">
              <span className="min-w-0">{value}</span>
              {external && <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-primary" />}
            </a>
          ) : value?.trim() || <span className="text-muted-foreground">Not set</span>}
        </dd>
      </div>
    </div>
  );
}

function Overview({ settings }: { settings: Settings }) {
  const phone = settings.phone?.replace(/[\s().-]/g, "");
  const whatsapp = settings.whatsapp?.replace(/[\s().+-]/g, "");
  const location = [settings.city, settings.state, settings.country].filter((value) => value?.trim()).join(", ");

  return (
    <>
      <div className="grid min-w-0 items-start gap-[18px] @min-[40rem]/main:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-[18px]">
          <RecordPanel title="Website identity" icon={Globe2}>
            <div className="min-w-0 wrap-anywhere">
              <h3 className="font-serif text-[28px] leading-tight tracking-tight">{settings.site_name || "Untitled website"}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{settings.tagline || "No tagline set"}</p>
            </div>
            <div className="min-w-0 border-t pt-5 wrap-anywhere">
              <p className="text-xs text-muted-foreground">Homepage headline</p>
              <p className="mt-2 font-serif text-[22px] leading-7">{settings.headline || "Not set"}</p>
              <p className="mt-2 text-sm leading-6 whitespace-pre-wrap text-muted-foreground">
                {settings.sub_headline || "No subheadline set"}
              </p>
            </div>
          </RecordPanel>
          <RecordPanel title="Contact details" icon={UserRound}>
            <dl className="grid min-w-0 gap-5">
              <Detail label="Email" icon={Mail} value={settings.email}
                href={settings.email && /^[^\s@?#]+@[^\s@?#]+$/.test(settings.email) ? `mailto:${settings.email}` : undefined} />
              <Detail label="Phone" icon={Phone} value={settings.phone}
                href={phone && /^\+?\d+$/.test(phone) ? `tel:${phone}` : undefined} />
              <Detail label="WhatsApp" icon={MessageCircle} value={settings.whatsapp}
                href={whatsapp && /^\d+$/.test(whatsapp) ? `https://wa.me/${whatsapp}` : undefined} external />
            </dl>
          </RecordPanel>
        </div>
        <div className="grid min-w-0 gap-[18px]">
          <RecordPanel title="Location" icon={MapPin}>
            <address className="text-sm leading-6 wrap-anywhere not-italic">
              <p className="font-medium whitespace-pre-wrap">{settings.address || "No street address set"}</p>
              {location && <p className="mt-1 text-muted-foreground">{location}</p>}
            </address>
          </RecordPanel>
          <RecordPanel title="Business hours" icon={Clock3}>
            <dl className="grid min-w-0 gap-4 text-sm">
              {[
                ["Monday to Friday", settings.business_hours_weekdays?.replace(/^mon(?:day)?\s*(?:-|–|to)\s*fri(?:day)?:\s*/i, "")],
                ["Saturday", settings.business_hours_saturday?.replace(/^sat(?:urday)?:\s*/i, "")],
              ].map(([day, hours]) => (
                <div key={day} className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                  <dt className="text-muted-foreground">{day}</dt>
                  <dd className="font-medium wrap-anywhere">{hours || "Not set"}</dd>
                </div>
              ))}
            </dl>
          </RecordPanel>
          <RecordPanel title="Social links" icon={Link2}>
            <dl className="grid min-w-0 gap-5">
              <Detail label="Facebook" value={settings.facebook_url} href={socialLink(settings.facebook_url || "")} external />
              <Detail label="TikTok" value={settings.tiktok_url} href={socialLink(settings.tiktok_url || "")} external />
            </dl>
          </RecordPanel>
        </div>
      </div>
      <footer className="flex flex-wrap justify-between gap-x-4 gap-y-2 px-1 text-xs text-muted-foreground">
        <span>Created <RecordTime value={settings.created_at} /></span>
        <span>Last updated <RecordTime value={settings.updated_at} /></span>
      </footer>
    </>
  );
}

export default function SettingsPage() {
  const { result, query } = useSettings();

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <WorkspaceBanner title="Settings" eyebrow={<>QuinTeriors <span aria-hidden="true">/</span> Administration</>}>
        <Button variant="outline" className={bannerOutline} disabled={query.isFetching} onClick={() => query.refetch()}>
          <RefreshCw aria-hidden="true" className={cn(query.isFetching && "animate-spin")} /> Refresh
        </Button>
        {result && !query.isError && (
          <Button asChild className={bannerAction}>
            <Link href={`/settings/edit/${result.id}`}><Pencil aria-hidden="true" /> Edit settings</Link>
          </Button>
        )}
      </WorkspaceBanner>
      {query.isError ? (
        <RecordLoadError message={settingsError(query.error)} retry={query.refetch} />
      ) : !result ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading settings…</p>
      ) : (
        <Overview settings={result} />
      )}
    </div>
  );
}
