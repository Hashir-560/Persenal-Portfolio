/**
 * Validates an external link URL on the client so untrusted javascript:/data: URIs
 * never reach anchor href attributes.
 */
export function getSafeExternalUrl(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Validates an image preview source (safe raster data URLs, safe root-relative paths, or http/https URLs).
 */
export function getSafeImageSrc(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }

  if (/^\/(?!\/|\\)[^\s"'<>]+$/.test(trimmed)) {
    return trimmed;
  }

  return getSafeExternalUrl(trimmed);
}
