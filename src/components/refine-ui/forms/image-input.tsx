"use client";

import { useCreate, type HttpError } from "@refinedev/core";
import { ImageOff, ImagePlus, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { FormControl, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { imageSource } from "@/lib/image-source";
import { cn } from "@/lib/utils";

const fileType = /^image\/(jpeg|png|gif|webp|avif)$/;
const fileName = /\.(jpe?g|png|gif|webp|avif)$/i;
const maxBytes = 5 * 1024 * 1024;

export const imageInputSchema = z.union([
  z.string().trim().refine((value) => !value || !!imageSource(value), "Enter an HTTP or HTTPS image URL or choose a file."),
  z.instanceof(File)
    .refine((file) => fileType.test(file.type) && fileName.test(file.name), "Choose a JPG, PNG, WebP, AVIF or GIF image.")
    .refine((file) => file.size > 0 && file.size <= maxBytes, "Choose a non-empty image up to 5 MB."),
]).nullable();

type ImageValue = z.infer<typeof imageInputSchema>;

export function ImagePreview({ value, label, large }: { value: ImageValue; label: string; large: boolean }) {
  const [src, setSrc] = useState<string>();
  const [failed, setFailed] = useState<string>();

  useEffect(() => {
    if (value instanceof File && imageInputSchema.safeParse(value).success) {
      const local = URL.createObjectURL(value);
      setSrc(local);
      return () => URL.revokeObjectURL(local);
    }
    const timer = setTimeout(() => setSrc(typeof value === "string" ? imageSource(value) : undefined), 350);
    return () => clearTimeout(timer);
  }, [value]);

  const unavailable = src && src === failed;
  const Icon = unavailable ? ImageOff : ImagePlus;
  return (
    <div className={cn(
      "relative grid w-full min-w-0 place-items-center overflow-hidden rounded-lg border border-dashed bg-muted/60 text-xs text-muted-foreground",
      large ? "h-48 @min-[46rem]/main:h-64" : "h-32 @min-[46rem]/main:h-40",
    )}>
      {src && !unavailable ? (
        <Image src={src} fill unoptimized alt={label + " preview"} referrerPolicy="no-referrer"
          className="object-contain" onError={() => setFailed(src)} />
      ) : (
        <span className="grid justify-items-center gap-1.5">
          <Icon aria-hidden="true" className="size-6 text-primary" strokeWidth={1.5} />
          {unavailable ? "Preview unavailable" : "No image selected"}
        </span>
      )}
    </div>
  );
}

export function useImageUpload() {
  const { mutateAsync, mutation } = useCreate<{ id: number; file_url: string }, HttpError, FormData>({
    resource: "uploads",
    mutationOptions: { retry: false, networkMode: "always" },
  });

  async function uploadFile(file: File) {
    const data = new FormData();
    data.append("image", file);
    const response = await mutateAsync({
      values: data, errorNotification: false, successNotification: false,
    });
    if (!imageSource(response.data?.file_url)) throw new Error("Missing image path");
    return response.data;
  }

  async function upload(file: File) {
    return (await uploadFile(file)).file_url;
  }

  return { upload, uploadFile, uploading: mutation.isPending };
}

export function ImageInput({ field, onChange, label, required = false, large = false }: {
  label: string;
  required?: boolean;
  large?: boolean;
  field: {
    name: string;
    value: ImageValue;
    ref: (element: HTMLInputElement | null) => void;
    onBlur: () => void;
  };
  onChange: (value: ImageValue) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const file = field.value instanceof File;

  return (
    <FormItem className="min-w-0">
      <div className="flex min-h-9 items-center justify-between gap-2">
        <FormLabel>{label}{required && <span className="text-destructive"> *</span>}</FormLabel>
        <input
          type="file" ref={fileInput} hidden accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          aria-label={label + " file"}
          onChange={(event) => {
            const selected = event.target.files?.[0];
            if (selected) onChange(selected);
            event.target.value = "";
          }}
        />
        <Button type="button" size="sm" variant="outline" className="h-9 rounded-lg shadow-none"
          aria-label={"Choose " + label.toLowerCase()} onClick={() => fileInput.current?.click()}>
          <ImagePlus aria-hidden="true" /> Choose file
        </Button>
      </div>
      <ImagePreview value={field.value} label={label} large={large} />
      <div className="relative min-w-0">
        <FormControl>
          <Input name={field.name} aria-required={required} ref={field.ref} onBlur={field.onBlur}
            value={field.value instanceof File ? field.value.name : field.value ?? ""}
            readOnly={file} className="h-11 rounded-lg pr-11 shadow-none" placeholder="Or paste an image URL"
            onChange={(event) => onChange(event.target.value)} />
        </FormControl>
        {field.value && (
          <Button type="button" size="icon" variant="ghost" className="absolute top-0 right-0 size-11"
            aria-label={"Remove " + label.toLowerCase()} onClick={() => onChange("")}>
            <X aria-hidden="true" />
          </Button>
        )}
      </div>
      <FormMessage />
    </FormItem>
  );
}
