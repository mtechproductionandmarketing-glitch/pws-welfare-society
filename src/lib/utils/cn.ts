type ClassValue = string | number | null | undefined | false | ClassValue[];

function toArray(value: ClassValue, out: string[]) {
  if (!value) return;
  if (Array.isArray(value)) {
    value.forEach((v) => toArray(v, out));
  } else {
    out.push(String(value));
  }
}

/** Minimal className combiner (no dependency on clsx/tailwind-merge needed for this scope). */
export function cn(...values: ClassValue[]): string {
  const out: string[] = [];
  values.forEach((v) => toArray(v, out));
  return out.join(' ');
}
