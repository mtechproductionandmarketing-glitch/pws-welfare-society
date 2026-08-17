// =====================================================================
// Hand-authored types mirroring supabase/migrations/*.sql exactly.
// If you change the schema, update this file (or regenerate with
// `supabase gen types typescript` once you have a live project linked).
// =====================================================================

export type AdminRole = 'super_admin' | 'editor';
export type EventStatus = 'upcoming' | 'past' | 'cancelled';
export type NewsStatus = 'draft' | 'published';
export type MessageFormType = 'contact' | 'volunteer' | 'partner';
export type MessageStatus = 'unread' | 'read' | 'archived';

export interface Admin {
  id: string;
  full_name: string;
  email: string;
  role: AdminRole;
  is_active: boolean;
  mfa_enforced: boolean;
  created_at: string;
  updated_at: string;
}

export interface Album {
  id: string;
  title: string;
  description: string | null;
  sort_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface GalleryImage {
  id: string;
  album_id: string | null;
  event_id: string | null;
  storage_path: string;
  caption: string | null;
  alt_text: string;
  sort_order: number;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Program {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  cover_image_path: string | null;
  sort_order: number;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  program_id: string | null;
  title: string;
  slug: string;
  description: string | null;
  cover_image_path: string | null;
  location: string | null;
  start_at: string;
  end_at: string | null;
  status: EventStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewsUpdate {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image_path: string | null;
  status: NewsStatus;
  published_at: string | null;
  author_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  full_name: string;
  role_title: string;
  photo_path: string | null;
  bio: string | null;
  sort_order: number;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  department_batch: string | null;
  subject: string | null;
  message: string;
  form_type: MessageFormType;
  status: MessageStatus;
  created_at: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  is_active: boolean;
  subscribed_at: string;
  unsubscribed_at: string | null;
}

export interface AuditLogEntry {
  id: string;
  admin_id: string | null;
  action: string;
  table_name: string;
  record_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

// ---------------------------------------------------------------------
// Insert/Update variants, written as plain explicit interfaces rather
// than `Partial<Row> & Pick<Row, ...>` intersections.
//
// IMPORTANT: this is not just a style preference. Under this project's
// strict TypeScript settings, @supabase/postgrest-js's compile-time
// select-string parser (postgrest-js 2.x) fails to resolve queries
// against intersection-typed Insert fields — every `.from(table)`
// call silently degrades to `never`, with no error at the type
// definition site itself, only at each call site. Plain interfaces
// (matching what `supabase gen types typescript` itself emits) avoid
// the issue entirely. If regenerating this file from a live project,
// keep this shape.
// ---------------------------------------------------------------------

export interface AdminInsert {
  id: string;
  full_name: string;
  email: string;
  role?: AdminRole;
  is_active?: boolean;
  mfa_enforced?: boolean;
}
export interface AdminUpdate {
  full_name?: string;
  email?: string;
  role?: AdminRole;
  is_active?: boolean;
  mfa_enforced?: boolean;
}

export interface AlbumInsert {
  title: string;
  description?: string | null;
  sort_order?: number;
  created_by?: string | null;
}
export interface AlbumUpdate {
  title?: string;
  description?: string | null;
  sort_order?: number;
}

export interface GalleryImageInsert {
  storage_path: string;
  album_id?: string | null;
  event_id?: string | null;
  caption?: string | null;
  alt_text?: string;
  sort_order?: number;
  uploaded_by?: string | null;
}
export interface GalleryImageUpdate {
  album_id?: string | null;
  event_id?: string | null;
  caption?: string | null;
  alt_text?: string;
  sort_order?: number;
}

export interface ProgramInsert {
  title: string;
  slug: string;
  summary?: string | null;
  description?: string | null;
  cover_image_path?: string | null;
  sort_order?: number;
  is_published?: boolean;
  created_by?: string | null;
}
export interface ProgramUpdate {
  title?: string;
  slug?: string;
  summary?: string | null;
  description?: string | null;
  cover_image_path?: string | null;
  sort_order?: number;
  is_published?: boolean;
}

export interface EventInsert {
  title: string;
  slug: string;
  start_at: string;
  program_id?: string | null;
  description?: string | null;
  cover_image_path?: string | null;
  location?: string | null;
  end_at?: string | null;
  status?: EventStatus;
  created_by?: string | null;
}
export interface EventUpdate {
  title?: string;
  slug?: string;
  start_at?: string;
  program_id?: string | null;
  description?: string | null;
  cover_image_path?: string | null;
  location?: string | null;
  end_at?: string | null;
  status?: EventStatus;
}

export interface NewsUpdateInsert {
  title: string;
  slug: string;
  excerpt?: string | null;
  content?: string;
  cover_image_path?: string | null;
  status?: NewsStatus;
  published_at?: string | null;
  author_id?: string | null;
}
export interface NewsUpdateUpdate {
  title?: string;
  slug?: string;
  excerpt?: string | null;
  content?: string;
  cover_image_path?: string | null;
  status?: NewsStatus;
  published_at?: string | null;
}

export interface TeamMemberInsert {
  full_name: string;
  role_title: string;
  photo_path?: string | null;
  bio?: string | null;
  sort_order?: number;
  is_active?: boolean;
  created_by?: string | null;
}
export interface TeamMemberUpdate {
  full_name?: string;
  role_title?: string;
  photo_path?: string | null;
  bio?: string | null;
  sort_order?: number;
  is_active?: boolean;
}

export interface ContactMessageInsert {
  name: string;
  email: string;
  message: string;
  phone?: string | null;
  department_batch?: string | null;
  subject?: string | null;
  form_type?: MessageFormType;
  status?: MessageStatus;
}
export interface ContactMessageUpdate {
  status?: MessageStatus;
}

export interface NewsletterSubscriberInsert {
  email: string;
  is_active?: boolean;
}
export interface NewsletterSubscriberUpdate {
  is_active?: boolean;
  unsubscribed_at?: string | null;
}

export interface AuditLogEntryInsert {
  admin_id?: string | null;
  action: string;
  table_name: string;
  record_id?: string | null;
  metadata?: Record<string, unknown> | null;
}

// ---------------------------------------------------------------------
// Supabase generated-style Database interface, so the typed client
// (createClient<Database>()) gives full autocomplete + type-checking.
// Each table needs Row / Insert / Update / Relationships to satisfy
// @supabase/postgrest-js's GenericTable shape.
// ---------------------------------------------------------------------
export interface Database {
  public: {
    Tables: {
      admins: { Row: Admin; Insert: AdminInsert; Update: AdminUpdate; Relationships: [] };
      albums: { Row: Album; Insert: AlbumInsert; Update: AlbumUpdate; Relationships: [] };
      gallery_images: {
        Row: GalleryImage;
        Insert: GalleryImageInsert;
        Update: GalleryImageUpdate;
        Relationships: [];
      };
      programs: { Row: Program; Insert: ProgramInsert; Update: ProgramUpdate; Relationships: [] };
      events: { Row: Event; Insert: EventInsert; Update: EventUpdate; Relationships: [] };
      news_updates: {
        Row: NewsUpdate;
        Insert: NewsUpdateInsert;
        Update: NewsUpdateUpdate;
        Relationships: [];
      };
      team_members: {
        Row: TeamMember;
        Insert: TeamMemberInsert;
        Update: TeamMemberUpdate;
        Relationships: [];
      };
      contact_messages: {
        Row: ContactMessage;
        Insert: ContactMessageInsert;
        Update: ContactMessageUpdate;
        Relationships: [];
      };
      newsletter_subscribers: {
        Row: NewsletterSubscriber;
        Insert: NewsletterSubscriberInsert;
        Update: NewsletterSubscriberUpdate;
        Relationships: [];
      };
      audit_log: {
        Row: AuditLogEntry;
        Insert: AuditLogEntryInsert;
        Update: Partial<AuditLogEntryInsert>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
