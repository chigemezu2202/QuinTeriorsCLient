"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { Check, Mail, Pencil, Phone, Upload, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthError } from "@/components/refine-ui/form/auth-layout";
import { RoleBadge } from "@/app/admins/_components/admin-display";
import type { Administrator } from "@/app/admins/_components/admin-data";
import { updateAccount } from "@providers/auth-provider/auth-provider.client";

async function thumbnail(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
    throw new Error("Choose a JPG, PNG or WebP under 5 MB.");
  }
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 192;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error();
    const size = Math.min(image.width, image.height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 192, 192);
    ctx.drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, 0, 0, 192, 192);
    return canvas.toDataURL("image/jpeg", 0.8);
  } finally {
    image.close();
  }
}

export function ProfileDetails({ admin, refresh }: { admin: Administrator; refresh: () => Promise<unknown> }) {
  const upload = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const initials = (admin.full_name || admin.email.split("@")[0]).split(/[ ._+-]+/).filter(Boolean)
    .slice(0, 2).map(part => part[0]).join("").toUpperCase();
  const picture = (
    <Avatar className="size-16">
      <AvatarImage src={(editing ? photo : admin.photo) || undefined} alt="Profile photo" className="object-cover" />
      <AvatarFallback className="bg-secondary text-lg font-semibold text-primary">{initials}</AvatarFallback>
    </Avatar>
  );

  async function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";
    setBusy(true);
    setError("");
    try {
      setPhoto(await thumbnail(file));
    } catch {
      setError("Choose a readable JPG, PNG or WebP image up to 5 MB.");
    } finally {
      setBusy(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const full_name = String(fields.get("name")).trim() || null;
    const phone = String(fields.get("phone")).trim() || null;
    if (phone && (!/^[+()0-9 .-]{6,32}$/.test(phone) || phone.replace(/\D/g, "").length < 6)) {
      setError("Enter a phone number with at least six digits.");
      return;
    }
    setBusy(true);
    setError("");
    const response = await updateAccount({ path: "me", body: { full_name, phone, photo } });
    if (response.success) {
      await refresh();
      setSaved(true);
      setEditing(false);
    } else setError(response.message);
    setBusy(false);
  }

  if (editing) {
    return (
      <form method="post" className="grid min-w-0 gap-5" onSubmit={save}>
        <div className="flex flex-wrap items-center gap-3">
          {picture}
          <input className="hidden" ref={upload} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Profile photo" onChange={selectPhoto} />
          <Button type="button" variant="outline" disabled={busy} className="h-11" onClick={() => upload.current?.click()}>
            <Upload aria-hidden="true" /> {photo ? "Change photo" : "Upload photo"}
          </Button>
          {photo && <Button type="button" variant="ghost" className="h-11" disabled={busy} onClick={() => setPhoto(null)}>Remove</Button>}
        </div>
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input className="mt-2 h-11 rounded-lg" id="name" name="name" autoComplete="name" maxLength={120} defaultValue={admin.full_name ?? ""} />
        </div>
        <div>
          <Label htmlFor="phone">Phone number</Label>
          <Input className="mt-2 h-11 rounded-lg" type="tel" id="phone" name="phone" autoComplete="tel" maxLength={32} defaultValue={admin.phone ?? ""} />
        </div>
        <AuthError message={error} />
        <div className="flex flex-wrap gap-2.5">
          <Button type="submit" className="h-11" disabled={busy}><Check aria-hidden="true" /> Save changes</Button>
          <Button type="button" className="h-11" variant="outline" disabled={busy} onClick={() => setEditing(false)}><X aria-hidden="true" /> Cancel</Button>
        </div>
      </form>
    );
  }

  return (
    <>
      <div className="flex min-w-0 items-center gap-4">
        {picture}
        <div className="grid min-w-0 gap-2">
          <p className="font-serif text-[26px] leading-tight tracking-tight wrap-anywhere">{admin.full_name || admin.email.split("@")[0]}</p>
          <RoleBadge role={admin.role} />
        </div>
      </div>
      <dl className="grid gap-4 border-t pt-5 text-sm">
        <div>
          <dt className="mb-1 flex items-center gap-2 text-xs text-muted-foreground"><Mail className="size-4" aria-hidden="true" /> Sign-in email</dt>
          <dd className="wrap-anywhere">{admin.email}</dd>
        </div>
        <div>
          <dt className="mb-1 flex items-center gap-2 text-xs text-muted-foreground"><Phone className="size-4" aria-hidden="true" /> Phone number</dt>
          <dd className="wrap-anywhere">{admin.phone || "Not provided"}</dd>
        </div>
      </dl>
      {saved && <p role="status" className="text-sm text-primary">Profile updated.</p>}
      <div className="flex flex-wrap gap-2.5">
        <Button className="h-11 rounded-lg" onClick={() => { setPhoto(admin.photo ?? null); setSaved(false); setError(""); setEditing(true); }}>
          <Pencil aria-hidden="true" /> Edit profile
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-lg">
          <Link href="/profile/change-email">Change email</Link>
        </Button>
      </div>
    </>
  );
}
