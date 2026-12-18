export function imageSource(value?: string | null) {
  const path = value?.trim();
  if (!path) return;
  try {
    if (/^\/uploads\/[\w-]+\.[a-z0-9]+$/i.test(path)) {
      return new URL(path, process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").href;
    }
    const url = new URL(path);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) return url.href;
  } catch {
    // Typing an incomplete URL should not trigger an image request.
  }
}
