import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitizes rich-text HTML (news article content) to strip any
 * executable script content, event handlers, or dangerous tags/attrs,
 * while preserving the formatting the TipTap editor produces.
 *
 * Applied on SAVE (server-side, in the news API route) AND again on
 * RENDER (public article page) — defense in depth per SRD §11/§19.
 */
export function sanitizeRichText(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'em', 'u', 's', 'a', 'ul', 'ol', 'li',
      'h2', 'h3', 'h4', 'blockquote', 'img', 'code', 'pre', 'hr',
    ],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'title'],
    ALLOW_DATA_ATTR: false,
  });
}

/** Strips ALL HTML — used for excerpts, meta descriptions, plain-text previews. */
export function stripHtml(html: string): string {
  return DOMPurify.sanitize(html, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim();
}
