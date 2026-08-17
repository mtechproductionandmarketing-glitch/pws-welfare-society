import { createClient } from '@/lib/supabase/server';

export interface DashboardStats {
  totalGalleryImages: number;
  upcomingEventsCount: number;
  publishedNewsCount: number;
  draftNewsCount: number;
  unreadMessagesCount: number;
  subscriberCount: number;
}

/**
 * All counts here are real Supabase queries (head:true count-only
 * requests), never hardcoded, per SRD §8 ("Do not use fake statistics
 * after database integration is complete").
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();

  const [gallery, upcomingEvents, publishedNews, draftNews, unreadMessages, subscribers] =
    await Promise.all([
      supabase.from('gallery_images').select('*', { count: 'exact', head: true }),
      supabase
        .from('events')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'upcoming'),
      supabase
        .from('news_updates')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'published'),
      supabase.from('news_updates').select('*', { count: 'exact', head: true }).eq('status', 'draft'),
      supabase
        .from('contact_messages')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'unread'),
      supabase
        .from('newsletter_subscribers')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true),
    ]);

  return {
    totalGalleryImages: gallery.count ?? 0,
    upcomingEventsCount: upcomingEvents.count ?? 0,
    publishedNewsCount: publishedNews.count ?? 0,
    draftNewsCount: draftNews.count ?? 0,
    unreadMessagesCount: unreadMessages.count ?? 0,
    subscriberCount: subscribers.count ?? 0,
  };
}

export async function getRecentGalleryUploads(limit = 5) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('gallery_images')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getUpcomingEventsAdmin(limit = 5) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('events')
    .select('*')
    .eq('status', 'upcoming')
    .order('start_at', { ascending: true })
    .limit(limit);
  return data ?? [];
}

export async function getRecentMessages(limit = 5) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  return data ?? [];
}
