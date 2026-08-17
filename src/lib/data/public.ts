import { createClient } from '@/lib/supabase/server';
import type { Event, GalleryImage, NewsUpdate, Program, TeamMember } from '@/types/database';

/**
 * Centralized read-only data access for the public site. Every query
 * here runs through the anon-key server client, so RLS's
 * "published/public content only" policies are the real enforcement —
 * these functions just keep query shape/ordering consistent and avoid
 * duplicating Supabase calls across pages.
 */

export async function getPublishedPrograms(): Promise<Program[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('programs')
    .select('*')
    .eq('is_published', true)
    .order('sort_order', { ascending: true });
  return data ?? [];
}

export async function getProgramBySlug(slug: string): Promise<Program | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('programs')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();
  return data ?? null;
}

export async function getEventsByProgramId(programId: string): Promise<Event[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('events')
    .select('*')
    .eq('program_id', programId)
    .order('start_at', { ascending: false });
  return data ?? [];
}

export async function getAllEvents(): Promise<Event[]> {
  const supabase = await createClient();
  const { data } = await supabase.from('events').select('*').order('start_at', { ascending: false });
  return data ?? [];
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  const supabase = await createClient();
  const { data } = await supabase.from('events').select('*').eq('slug', slug).maybeSingle();
  return data ?? null;
}

export async function getGalleryForEvent(eventId: string): Promise<GalleryImage[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('gallery_images')
    .select('*')
    .eq('event_id', eventId)
    .order('sort_order', { ascending: true });
  return data ?? [];
}

export async function getAllGalleryImages(): Promise<GalleryImage[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('gallery_images')
    .select('*')
    .order('sort_order', { ascending: true });
  return data ?? [];
}

export async function getGalleryPreview(limit = 8): Promise<GalleryImage[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('gallery_images')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getPublishedNews(limit?: number): Promise<NewsUpdate[]> {
  const supabase = await createClient();
  let query = supabase
    .from('news_updates')
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false });
  if (limit) query = query.limit(limit);
  const { data } = await query;
  return data ?? [];
}

export async function getNewsBySlug(slug: string): Promise<NewsUpdate | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('news_updates')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();
  return data ?? null;
}

export async function getActiveTeamMembers(): Promise<TeamMember[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('team_members')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  return data ?? [];
}

export async function getUpcomingEvents(limit = 3): Promise<Event[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('events')
    .select('*')
    .eq('status', 'upcoming')
    .order('start_at', { ascending: true })
    .limit(limit);
  return data ?? [];
}
