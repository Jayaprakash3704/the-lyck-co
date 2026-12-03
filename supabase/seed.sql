-- ============================================================================
-- THE LYCK CO. — PHASE 2: IDEMPOTENT INITIAL SEED DATA
-- Safe to run repeatedly: uses ON CONFLICT DO NOTHING so existing admin edits
-- are never overwritten.
-- ============================================================================

-- 1. Official Company & Site Settings
INSERT INTO public.site_settings (
  singleton_key,
  company_name,
  legal_name,
  tagline,
  description,
  primary_phone,
  secondary_phone,
  email,
  address,
  instagram_url,
  instagram_handle,
  social_links,
  logo_dark_url,
  logo_light_url,
  footer_note,
  privacy_notice,
  contact_form_enabled,
  show_portfolio,
  show_announcements,
  default_seo_title,
  default_seo_description,
  allow_indexing
)
VALUES (
  'default',
  'The LYCK Co.',
  'The LYCK Co.',
  'Turning Plans Into Experiences.',
  'The LYCK Co. brings ideas, creativity, and execution together to create meaningful experiences through events, digital solutions, and innovative brand initiatives.',
  '+91 7010377731',
  '+91 7010667500',
  'thelyckco@gmail.com',
  'MCU Creations, Masakalipalayam, Uppilipalayam, Coimbatore - 641 004.',
  'https://www.instagram.com/lyck.events/',
  '@lyck.events',
  '[{"platform":"instagram","label":"@lyck.events","url":"https://www.instagram.com/lyck.events/"}]'::jsonb,
  '/brand/lyck-logo-dark.svg',
  '/brand/lyck-logo-light.svg',
  'The LYCK Co.',
  'We collect your contact details solely to respond to your enquiry or review your application. We do not sell or share your personal information with third parties for marketing.',
  TRUE,
  FALSE,
  TRUE,
  'The LYCK Co. | Turning Plans Into Experiences.',
  'The LYCK Co. brings ideas, creativity, and execution together to create meaningful experiences through events, digital solutions, and innovative brand initiatives.',
  FALSE
)
ON CONFLICT (singleton_key) DO NOTHING;

-- 2. Business Divisions (Brands)
INSERT INTO public.brands (
  name,
  slug,
  short_label,
  tagline,
  short_description,
  description,
  extended_description,
  status,
  status_label,
  cta_label,
  display_order,
  seo_title,
  seo_description,
  no_index
)
VALUES
  (
    'LYCK Events',
    'events',
    'Events',
    'Turning Plans Into Experiences.',
    'An events-focused division specializing in planning, organizing, and executing experiences.',
    'An events-focused division specializing in planning, organizing, and executing experiences.',
    'LYCK Events is the active experiential division of The LYCK Co., bringing together strategic planning, creative direction, and disciplined coordination to deliver memorable live and brand-led gatherings.',
    'published',
    'Active',
    'Explore LYCK Events',
    1,
    'LYCK Events | The LYCK Co.',
    'Explore LYCK Events, the active events division of The LYCK Co. focused on planning, organizing, and executing meaningful experiences.',
    FALSE
  ),
  (
    'LYCK Digital',
    'digital',
    'Digital',
    NULL,
    'A future division focused on digital marketing and brand promotion.',
    'A future division focused on digital marketing and brand promotion.',
    NULL,
    'coming_soon',
    'Coming Soon',
    'View Division',
    2,
    'LYCK Digital — Coming Soon | The LYCK Co.',
    'LYCK Digital is an upcoming division of The LYCK Co. focused on digital marketing and brand promotion.',
    TRUE
  ),
  (
    'LYCK Media',
    'media',
    'Media',
    NULL,
    'A future media and creative division.',
    'A future media and creative division.',
    NULL,
    'coming_soon',
    'Coming Soon',
    'View Division',
    3,
    'LYCK Media — Coming Soon | The LYCK Co.',
    'LYCK Media is an upcoming media and creative division of The LYCK Co.',
    TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 3. Services (Linked to respective divisions)
INSERT INTO public.services (
  brand_id,
  title,
  slug,
  short_description,
  description,
  display_order,
  is_featured,
  approval_status,
  status
)
SELECT
  b.id,
  s.title,
  s.slug,
  s.short_description,
  s.description,
  s.display_order,
  s.is_featured,
  s.approval_status,
  'published'
FROM (
  VALUES
    ('events', 'Event Planning & Management', 'event-planning-management', 'End-to-end planning frameworks designed to take concepts from initial brief through structured execution.', 'Provisional scope covering timeline architecture, vendor alignment, guest flow, and on-ground coordination.', 1, TRUE, 'provisional'),
    ('events', 'Corporate Events', 'corporate-events', 'Structured corporate gatherings, leadership forums, and company milestones tailored to brand standards.', 'Provisional scope covering venue staging, program flow, and stakeholder experience.', 2, TRUE, 'provisional'),
    ('events', 'Brand Activations', 'brand-activations', 'Tactile, in-person brand moments crafted to spark audience connection and lasting recall.', 'Provisional scope covering experiential concepts, spatial storytelling, and audience engagement.', 3, TRUE, 'provisional'),
    ('events', 'Promotional Events', 'promotional-events', 'Launch moments and promotional showcases built to introduce products, campaigns, and initiatives.', 'Provisional scope covering launch staging, experiential touchpoints, and promotional coordination.', 4, FALSE, 'provisional'),
    ('events', 'Creative Experiences', 'creative-experiences', 'Curated experiential concepts that blend atmosphere, narrative, and intentional design.', 'Provisional scope covering thematic direction, guest journey design, and sensory details.', 5, FALSE, 'provisional'),
    ('events', 'Event Production & Coordination', 'event-production-coordination', 'Disciplined technical, logistical, and on-site execution ensuring every element runs seamlessly.', 'Provisional scope covering production schedules, staging logistics, and run-of-show management.', 6, FALSE, 'provisional'),
    ('digital', 'Digital Marketing & Brand Promotion', 'digital-marketing-future', 'Planned capability under LYCK Digital. Not currently active during this phase.', NULL, 7, FALSE, 'future'),
    ('media', 'Media & Creative Production', 'media-creative-future', 'Planned capability under LYCK Media. Not currently active during this phase.', NULL, 8, FALSE, 'future')
) AS s(brand_slug, title, slug, short_description, description, display_order, is_featured, approval_status)
JOIN public.brands b ON b.slug = s.brand_slug
ON CONFLICT (slug) DO NOTHING;

-- 4. Structured Pages Content (Migrated from Phase 1)
INSERT INTO public.pages (title, slug, status, seo_title, seo_description, published_at, content)
VALUES
  (
    'Homepage',
    'home',
    'published',
    'The LYCK Co. | Turning Plans Into Experiences.',
    'The LYCK Co. brings ideas, creativity, and execution together to create meaningful experiences through events, digital solutions, and innovative brand initiatives.',
    NOW(),
    '{
      "hero": {
        "eyebrow": "The LYCK Co.",
        "headline": "Turning Plans Into Experiences.",
        "description": "The LYCK Co. brings ideas, creativity, and execution together to create meaningful experiences through events, digital solutions, and innovative brand initiatives.",
        "primaryCta": { "label": "Explore Our Services", "href": "/services" },
        "secondaryCta": { "label": "Let''s Talk", "href": "/contact" }
      },
      "about": {
        "eyebrow": "About The LYCK Co.",
        "headline": "A growing multi-division creative company built around execution.",
        "paragraphs": [
          "The LYCK Co. unites creative direction, strategic planning, and disciplined delivery under one parent house. Rather than treating ideas and execution as separate steps, we build cohesive experiences from the ground up.",
          "Beginning with our active events division and expanding into digital and media initiatives, our focus remains constant: thoughtful preparation, refined presentation, and experiences that resonate."
        ],
        "cta": { "label": "About Us", "href": "/about" }
      },
      "divisions": {
        "eyebrow": "Our Business Divisions",
        "headline": "Focused divisions. One shared standard.",
        "description": "Each division within The LYCK Co. is structured to specialize deeply while upholding a unified creative and operational standard."
      },
      "services": {
        "eyebrow": "Our Services",
        "headline": "Capabilities shaped around the experience.",
        "description": "Our core experiential offerings are structured through LYCK Events, with future digital and media capabilities in development.",
        "provisionalNotice": "Provisional service framework — subject to final client confirmation.",
        "cta": { "label": "View All Services", "href": "/services" }
      },
      "events": {
        "eyebrow": "Upcoming Events",
        "headline": "Experiences on the horizon.",
        "emptyStateMessage": "Something exciting is in the works. Stay tuned for our upcoming experiences.",
        "cta": { "label": "View Events Calendar", "href": "/events" }
      },
      "portfolio": {
        "eyebrow": "Portfolio & Experiences",
        "headline": "Selected work and live moments.",
        "description": "A curated look at environments, gatherings, and brand experiences delivered by The LYCK Co."
      },
      "whyLyck": {
        "eyebrow": "Why The LYCK Co.",
        "headline": "Principles that guide every plan we turn into reality.",
        "principles": [
          { "number": "01", "title": "Creative Thinking", "description": "Original concepts grounded in clarity, purpose, and contemporary taste rather than templates." },
          { "number": "02", "title": "Thoughtful Planning", "description": "Structured preparation that anticipates details early and aligns every stakeholder." },
          { "number": "03", "title": "Attention to Detail", "description": "Careful refinement across visual language, atmosphere, pacing, and guest touchpoints." },
          { "number": "04", "title": "Seamless Execution", "description": "Calm, reliable coordination from early concepting through final on-site delivery." },
          { "number": "05", "title": "Meaningful Experiences", "description": "Work designed to leave a lasting, genuine impression on the people who attend and engage." }
        ]
      },
      "contactCta": {
        "eyebrow": "Start a Project",
        "headline": "Have something in mind? Let''s make it happen.",
        "description": "Whether you are planning an upcoming gathering, brand activation, or future collaboration, we would love to hear what you are building.",
        "cta": { "label": "Start a Conversation", "href": "/contact" }
      }
    }'::jsonb
  ),
  (
    'About Us',
    'about',
    'published',
    'About Us | The LYCK Co.',
    'Learn about The LYCK Co., a growing multi-division creative company focused on creativity, strategic planning, execution, and meaningful experiences.',
    NOW(),
    '{
      "eyebrow": "About Us",
      "headline": "Creativity, planning, and execution under one roof.",
      "intro": "The LYCK Co. is a multi-division creative company dedicated to turning ambitious plans into well-crafted experiences.",
      "pillars": [
        { "title": "Strategic Clarity", "description": "Every engagement begins with understanding the objective, the audience, and the atmosphere required to make it memorable." },
        { "title": "Multi-Division Vision", "description": "Structured with LYCK Events as our active foundation, alongside upcoming divisions in LYCK Digital and LYCK Media." },
        { "title": "Execution Discipline", "description": "Great concepts only matter when they land cleanly. We treat logistics, pacing, and presentation with equal rigor." }
      ]
    }'::jsonb
  ),
  (
    'Services',
    'services',
    'published',
    'Services | The LYCK Co.',
    'Explore service capabilities across The LYCK Co. and LYCK Events, plus upcoming digital and media divisions.',
    NOW(),
    '{
      "eyebrow": "Our Services",
      "headline": "Capabilities shaped around the experience.",
      "description": "Our core experiential offerings are structured through LYCK Events, with future digital and media capabilities in development.",
      "provisionalNotice": "Provisional service framework — subject to final client confirmation."
    }'::jsonb
  ),
  (
    'Events',
    'events',
    'published',
    'Events | The LYCK Co.',
    'Explore upcoming experiences and events organized by The LYCK Co. and LYCK Events.',
    NOW(),
    '{
      "eyebrow": "Upcoming Events",
      "headline": "Experiences on the horizon.",
      "description": "Verified upcoming experiences, showcases, and announcements from The LYCK Co. and LYCK Events.",
      "emptyStateMessage": "Something exciting is in the works. Stay tuned for our upcoming experiences."
    }'::jsonb
  ),
  (
    'Careers',
    'careers',
    'published',
    'Careers | The LYCK Co.',
    'Explore career opportunities at The LYCK Co. across events, digital, and media divisions.',
    NOW(),
    '{
      "eyebrow": "Careers",
      "headline": "Build experiences with us.",
      "description": "We value thoughtful planners, creative thinkers, and detail-oriented collaborators across our growing divisions.",
      "emptyStateMessage": "There are no current openings. Please check back for future opportunities."
    }'::jsonb
  ),
  (
    'Contact',
    'contact',
    'published',
    'Contact | The LYCK Co.',
    'Connect with The LYCK Co. regarding LYCK Events, upcoming divisions, or future collaborations.',
    NOW(),
    '{
      "eyebrow": "Contact",
      "headline": "Let''s start a conversation.",
      "description": "Share what you are planning or which division you are looking to collaborate with.",
      "disabledNotice": "Online enquiry submission is temporarily paused. Please reach us directly via phone or email."
    }'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;

-- 5. Initial SEO Metadata entries
INSERT INTO public.seo_metadata (entity_type, entity_slug, meta_title, meta_description, no_index)
VALUES
  ('page', 'home', 'The LYCK Co. | Turning Plans Into Experiences.', 'The LYCK Co. brings ideas, creativity, and execution together to create meaningful experiences through events, digital solutions, and innovative brand initiatives.', FALSE),
  ('page', 'about', 'About Us | The LYCK Co.', 'Learn about The LYCK Co., a growing multi-division creative company focused on creativity, strategic planning, execution, and meaningful experiences.', FALSE),
  ('page', 'services', 'Services | The LYCK Co.', 'Explore service capabilities across The LYCK Co. and LYCK Events, plus upcoming digital and media divisions.', FALSE),
  ('page', 'events', 'Events | The LYCK Co.', 'Explore upcoming experiences and events organized by The LYCK Co. and LYCK Events.', FALSE),
  ('page', 'careers', 'Careers | The LYCK Co.', 'Explore career opportunities at The LYCK Co. across events, digital, and media divisions.', FALSE),
  ('page', 'contact', 'Contact | The LYCK Co.', 'Connect with The LYCK Co. regarding LYCK Events, upcoming divisions, or future collaborations.', FALSE),
  ('brand', 'events', 'LYCK Events | The LYCK Co.', 'Explore LYCK Events, the active events division of The LYCK Co. focused on planning, organizing, and executing meaningful experiences.', FALSE),
  ('brand', 'digital', 'LYCK Digital — Coming Soon | The LYCK Co.', 'LYCK Digital is an upcoming division of The LYCK Co. focused on digital marketing and brand promotion.', TRUE),
  ('brand', 'media', 'LYCK Media — Coming Soon | The LYCK Co.', 'LYCK Media is an upcoming media and creative division of The LYCK Co.', TRUE)
ON CONFLICT (entity_type, entity_slug) DO NOTHING;
