-- =====================================================================
-- PWS Website — Development Seed Data
--
-- ⚠️  ALL DATA IN THIS FILE IS DEMO/PLACEHOLDER CONTENT.
--     It is clearly marked "[DEMO]" and must be replaced or removed
--     before production launch. Run this only against a development
--     or staging Supabase project — never production.
--
-- IMPORTANT — admin accounts:
-- This file does NOT create auth.users rows or set passwords (Supabase
-- Auth owns credentials; we never write them directly). To create your
-- first Super Admin:
--   1. In the Supabase Dashboard → Authentication → Users → Add User,
--      create a user with a strong password (or invite by email).
--   2. Copy that user's UUID.
--   3. Run:
--        insert into public.admins (id, full_name, email, role, is_active)
--        values ('<uuid-from-step-2>', 'Your Name', 'you@paf-iast.edu.pk', 'super_admin', true);
--   4. Repeat with role='editor' for additional demo Editor accounts.
--
-- See README.md § "Admin Creation" for full step-by-step instructions.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Programs ("What We Do")
-- ---------------------------------------------------------------------
insert into public.programs (title, slug, summary, description, is_published, sort_order) values
('[DEMO] Student Welfare Fund', 'student-welfare-fund',
 'Financial support for students facing hardship.',
 'The Student Welfare Fund provides need-based financial assistance to PAF-IAST students, covering emergency expenses, tuition gaps, and essential supplies. Funded through Society membership drives and partner contributions.',
 true, 1),
('[DEMO] Peer Mentorship Program', 'peer-mentorship-program',
 'Senior students mentoring incoming freshers.',
 'Pairs incoming students with senior mentors for academic and campus-life guidance during their first two semesters.',
 true, 2),
('[DEMO] Community Outreach', 'community-outreach',
 'Volunteer drives supporting the wider Haripur community.',
 'Regular blood donation camps, food drives, and educational outreach to underserved schools in the Haripur area.',
 true, 3);

-- ---------------------------------------------------------------------
-- Team members
-- ---------------------------------------------------------------------
insert into public.team_members (full_name, role_title, bio, sort_order, is_active) values
('[DEMO] Ayesha Khan', 'President', 'Final-year Computer Science student leading Society operations.', 1, true),
('[DEMO] Bilal Ahmed', 'Vice President', 'Coordinates events and partner relations.', 2, true),
('[DEMO] Sara Malik', 'General Secretary', 'Oversees membership records and correspondence.', 3, true),
('[DEMO] Usman Tariq', 'Treasurer', 'Manages the Welfare Fund and financial reporting.', 4, true);

-- ---------------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------------
insert into public.events (title, slug, description, location, start_at, end_at, status) values
('[DEMO] Annual Charity Bazaar', 'annual-charity-bazaar',
 'A campus-wide bazaar raising funds for the Student Welfare Fund, featuring stalls, food, and student performances.',
 'PAF-IAST Main Campus, Haripur', now() + interval '21 days', now() + interval '21 days' + interval '6 hours',
 'upcoming'),
('[DEMO] Winter Blood Donation Camp', 'winter-blood-donation-camp',
 'Partnering with a local hospital to host a campus blood donation drive.',
 'PAF-IAST Auditorium', now() + interval '10 days', now() + interval '10 days' + interval '4 hours',
 'upcoming'),
('[DEMO] Fresher''s Welcome Mixer', 'freshers-welcome-mixer',
 'An orientation mixer connecting new students with mentors and Society office-bearers.',
 'PAF-IAST Auditorium', now() - interval '40 days', now() - interval '40 days' + interval '3 hours',
 'past');

-- ---------------------------------------------------------------------
-- News / Updates
-- ---------------------------------------------------------------------
insert into public.news_updates (title, slug, excerpt, content, status, published_at) values
('[DEMO] PWS Raises Record Funds at Spring Drive', 'pws-raises-record-funds-spring-drive',
 'This year''s Spring membership drive brought in the highest contributions in Society history.',
 '<p>[DEMO CONTENT] The PAF-IAST Welfare Society concluded its Spring membership drive with record participation, thanks to student volunteers across all departments...</p>',
 'published', now() - interval '5 days'),
('[DEMO] New Peer Mentorship Cohort Begins', 'new-peer-mentorship-cohort-begins',
 'Over 60 incoming students matched with senior mentors this semester.',
 '<p>[DEMO CONTENT] The Peer Mentorship Program welcomed its largest cohort yet this semester...</p>',
 'published', now() - interval '15 days'),
('[DEMO] Draft: Upcoming Bazaar Planning Notes', 'draft-upcoming-bazaar-planning-notes',
 'Internal planning notes — not yet ready for publication.',
 '<p>[DEMO DRAFT CONTENT — internal planning notes, not for public display.]</p>',
 'draft', null);

-- Note: gallery_images, contact_messages, and newsletter_subscribers are
-- intentionally left empty here since they require either uploaded
-- storage objects or represent real user submissions — seed those
-- manually via the admin portal after setup if you want sample data.
