import { z } from 'zod';

// =====================================================================
// Shared validation schemas. Used both client-side (react-hook-form
// resolvers) and server-side (API routes / Server Actions re-validate
// independently — never trust client validation alone, per SRD §32).
// =====================================================================

// ---------------------------------------------------------------------
// Public forms
// ---------------------------------------------------------------------
export const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(200),
  email: z.string().trim().email('Please enter a valid email address.').max(255),
  subject: z.string().trim().max(200).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Message should be at least 10 characters.').max(5000),
  turnstileToken: z.string().min(1, 'Please complete the verification.'),
});
export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const volunteerFormSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(200),
  email: z.string().trim().email('Please enter a valid email address.').max(255),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  department_batch: z.string().trim().max(150).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Please tell us a bit more.').max(5000),
  form_type: z.enum(['volunteer', 'partner']),
  turnstileToken: z.string().min(1, 'Please complete the verification.'),
});
export type VolunteerFormValues = z.infer<typeof volunteerFormSchema>;

export const newsletterFormSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(255),
  turnstileToken: z.string().min(1, 'Please complete the verification.'),
});
export type NewsletterFormValues = z.infer<typeof newsletterFormSchema>;

// ---------------------------------------------------------------------
// Admin: auth
// ---------------------------------------------------------------------
export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});
export type LoginValues = z.infer<typeof loginSchema>;

// ---------------------------------------------------------------------
// Admin: content management
// ---------------------------------------------------------------------
const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Slug must be at least 3 characters.')
  .max(150)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only.');

export const eventSchema = z
  .object({
    title: z.string().trim().min(3, 'Title is required.').max(200),
    slug: slugSchema,
    description: z.string().trim().max(10000).optional().or(z.literal('')),
    location: z.string().trim().max(300).optional().or(z.literal('')),
    start_at: z.string().min(1, 'Start date/time is required.'),
    end_at: z.string().optional().or(z.literal('')),
    status: z.enum(['upcoming', 'past', 'cancelled']),
    cover_image_path: z.string().optional().or(z.literal('')),
    program_id: z.string().uuid().optional().or(z.literal('')),
  })
  .refine(
    (data) => !data.end_at || new Date(data.end_at) >= new Date(data.start_at),
    { message: 'End time must be after the start time.', path: ['end_at'] }
  );
export type EventValues = z.infer<typeof eventSchema>;

export const newsSchema = z.object({
  title: z.string().trim().min(3, 'Title is required.').max(200),
  slug: slugSchema,
  excerpt: z.string().trim().max(500).optional().or(z.literal('')),
  content: z.string().trim().min(1, 'Content is required.'),
  status: z.enum(['draft', 'published']),
  cover_image_path: z.string().optional().or(z.literal('')),
});
export type NewsValues = z.infer<typeof newsSchema>;

export const teamMemberSchema = z.object({
  full_name: z.string().trim().min(2, 'Name is required.').max(150),
  role_title: z.string().trim().min(2, 'Role is required.').max(150),
  bio: z.string().trim().max(2000).optional().or(z.literal('')),
  photo_path: z.string().optional().or(z.literal('')),
  // No .default() here — defaults would make these fields optional on
  // the resolver's input type but required on its output type, which
  // breaks react-hook-form's Resolver<T> generic matching against
  // useForm<TeamMemberValues>. The form itself supplies equivalent
  // defaultValues (sort_order: 0, is_active: true) instead.
  sort_order: z.number().int().min(0),
  is_active: z.boolean(),
});
export type TeamMemberValues = z.infer<typeof teamMemberSchema>;

export const galleryImageUpdateSchema = z.object({
  caption: z.string().trim().max(300).optional().or(z.literal('')),
  alt_text: z.string().trim().min(1, 'Alt text is required for accessibility.').max(300),
  album_id: z.string().uuid().optional().or(z.literal('')),
  event_id: z.string().uuid().optional().or(z.literal('')),
  sort_order: z.number().int().min(0).optional(),
});
export type GalleryImageUpdateValues = z.infer<typeof galleryImageUpdateSchema>;

export const albumSchema = z.object({
  title: z.string().trim().min(2, 'Title is required.').max(150),
  description: z.string().trim().max(1000).optional().or(z.literal('')),
});
export type AlbumValues = z.infer<typeof albumSchema>;

export const inviteAdminSchema = z.object({
  full_name: z.string().trim().min(2, 'Name is required.').max(150),
  email: z.string().trim().email('Please enter a valid email address.'),
  role: z.enum(['super_admin', 'editor']),
});
export type InviteAdminValues = z.infer<typeof inviteAdminSchema>;

export const updateAdminRoleSchema = z.object({
  admin_id: z.string().uuid(),
  role: z.enum(['super_admin', 'editor']).optional(),
  is_active: z.boolean().optional(),
});
export type UpdateAdminRoleValues = z.infer<typeof updateAdminRoleSchema>;

// File upload constraints (mirrors storage bucket config in
// supabase/migrations/0005_storage.sql — defense in depth).
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
