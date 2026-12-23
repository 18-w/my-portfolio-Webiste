/**
 * HAZEM AMRO PORTFOLIO — script.js
 * -----------------------------------------
 * Handles:
 * - Cinema loader (safe hide: DOMContentLoaded + load + 2500ms fallback)
 * - Reading progress bar
 * - Header scroll state + mobile nav
 * - Custom cinematic cursor (pointer: fine only)
 * - Interactive hero chapter/timecode bar
 * - Filterable works gallery
 * - Video modal (local mp4 / YouTube / Vimeo / external)
 * - Contact form basic validation + submit + honeypot
 * - Scroll reveal (respecting prefers-reduced-motion)
 *
 * Defensive by design: loader hide is isolated so it never hangs.
 */

(function () {
  'use strict';

  /* =========================================
   * 0. UTILITIES & STATE
   * ========================================= */
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var APP = {
    lang: 'en',
    theme: 'dark',
    motion: !prefersReducedMotion.matches,
    sound: false,
    audioCtx: null
  };

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
  function safeFocus(el) {
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) {} }
  }

  var I18N = {
    en: {
      loader_label: 'Loading the experience',
      cursor_view: 'VIEW',
      menu_open: 'Open menu',
      menu_close: 'Close menu',
      nav_aria: 'Primary navigation',
      nav_work: 'Work',
      nav_services: 'Services',
      nav_about: 'About',
      nav_contact: 'Contact',
      nav_cta: 'Start a project',
      hero_eyebrow: 'Filmmaker & Video Editor — Amman, Jordan',
      hero_chapter_label: 'Introduction',
      hero_title_1: 'Turning moments',
      hero_title_2: 'into feeling.',
      hero_lead_1: "I'm Hazem Amro, a filmmaker and video editor based in Amman. I craft films with mood, rhythm, and intention,",
      hero_lead_2: 'shaping every story from the first frame to the final cut.',
      hero_watch: 'Watch Showreel',
      hero_view_projects: 'View Projects',
      stat_projects: 'Projects',
      stat_years: 'Years of craft',
      stat_story: 'Story first',
      hero_play_reel: 'Play Showreel',
      now_playing: 'NOW PLAYING',
      chapter_1_title: 'The Showreel',
      chapter_1_desc: 'A quick glimpse of the mood, rhythm, and stories I love to tell.',
      chapter_intro: 'Intro',
      chapter_work: 'Work',
      chapter_services: 'Services',
      chapter_contact: 'Contact',
      chapter_2_title: 'Selected Work',
      chapter_2_desc: 'A curated selection of films and edits shaped with care.',
      chapter_3_title: 'What I Do',
      chapter_3_desc: 'From shoot to final cut, crafted with clarity.',
      chapter_4_title: "Let's Talk",
      chapter_4_desc: "Have an idea? Let's make it real.",
      scroll: 'SCROLL',
      works_eyebrow: 'Selected Work',
      works_title_1: 'Shots that',
      works_title_2: 'hold their breath.',
      works_lead: 'A selection of documentary, commercial, and music projects. Each piece is built on a distinct mood and a clear story.',
      filter_all: 'All', filter_doc: 'Documentary', filter_commercial: 'Commercial', filter_music: 'Music', filter_narrative: 'Narrative',
      play: 'Play',
      services_eyebrow: 'Services',
      services_title_1: 'A craft shaped',
      services_title_2: 'by precision.',
      services_lead: 'From first idea to final delivery. I work with care at every stage so the story lands with meaning.',
      svc_1_title: 'Directing & Scenario', svc_1_desc: 'Building the idea and turning it into a clear, calm visual vision: treatment, script, shot mood, and a plan for every frame.',
      svc_2_title: 'Editing', svc_2_desc: 'Editing is where the real story takes shape. I cut for rhythm, emotion, and smooth transitions so the scene feels intentional.',
      svc_3_title: 'Color Grading', svc_3_desc: 'Color is the visual identity that completes the feeling. Cinematic grading that supports the tone, from cold to warm.',
      svc_4_title: 'Sound Design', svc_4_desc: 'Cleaning dialogue, music, and sound effects. Sound is half the experience — it brings the scene to life.',
      footer_tagline: 'Filmmaker & Video Editor — Amman',
      footer_note: 'Designed with care — calm colors, a cinematic rhythm, and a story in every frame.',
      notify_title: 'Stay in touch',
      notify_text: "Leave your email and I'll get back to you. Once you press send, I'll receive a note in my inbox.",
      notify_email_label: 'Your email',
      send: 'Send',
      back_to_top: 'Back to top',
      top: 'TOP',
      finale_eyebrow: 'Final Scene',
      finale_title_1: 'Every frame',
      finale_title_2: 'leaves a feeling.',
      finale_text: "Thanks for watching. If you have a story in mind, let’s bring it to the screen.",
      finale_cta: 'Start the next scene',
      finale_replay: 'Back to opening',
      form_sending: 'Sending...',
      form_sent: 'Sent.',
      form_error: 'Something went wrong. Please try again.',
      email_required: 'Please enter your email first.',
      email_invalid: 'Please enter a valid email address.',
      theme_day: 'Switch to day mode',
      theme_night: 'Switch to night mode',
      motion_on: 'Enable motion',
      motion_off: 'Reduce motion',
      sound_on: 'Enable sound',
      sound_off: 'Mute sound',
      lang_label: 'AR',
      scroll_to_works: 'Scroll to work section',
      chapter_timeline: 'Chapter timeline',
      hero_aria: 'Introduction',
      scroll_down: 'Scroll down',
      process_eyebrow: 'How it comes together',
      work_filters: 'Work filters',
      tag_documentary: 'Documentary', tag_commercial: 'Commercial', tag_music: 'Music', tag_narrative: 'Narrative',
      work_1_title: 'City Pulse', work_1_sub: 'Direction & Editing — Amman',
      work_2_title: 'Brand Film', work_2_sub: 'Editing & Color Grading',
      work_3_title: 'Night Drift', work_3_sub: 'Direction & Music Video Edit',
      work_4_title: 'A Short Distance', work_4_sub: 'Editing & Story Build — Local MP4 file',
      work_5_title: 'The Space Between', work_5_sub: 'Direction & Brand Film Production',
      work_6_title: 'Faces of Amman', work_6_sub: 'Cinematography, Editing & Documentary',
      open_youtube: 'YouTube', open_vimeo: 'Vimeo',
      works_note: 'A few sample links are used as placeholders. Replace them with your own YouTube/Vimeo links or local files in assets/videos/.',
      svc_1_li1: 'Treatment & concept development', svc_1_li2: 'Script & scene direction', svc_1_li3: 'Shot list & breakdown',
      svc_2_li1: 'Narrative and commercial editing', svc_2_li2: 'Rhythm & pacing', svc_2_li3: 'Multi-format delivery',
      svc_3_li1: 'Primary / secondary correction', svc_3_li2: 'Creative look development', svc_3_li3: 'Rec.709 / web delivery',
      svc_4_li1: 'Dialogue cleanup & mix', svc_4_li2: 'Sound FX & ambience', svc_4_li3: 'Music sync & final polish',
      proc_1_t: 'Listen', proc_1_d: 'We understand the idea, the feeling, and the goal before the first frame.',
      proc_2_t: 'Shape the vision', proc_2_d: 'We build the story, rhythm, and visual direction so the shoot has a clear soul.',
      proc_3_t: 'Cut the story', proc_3_d: 'Color, sound, and final details come together to deliver a piece that lasts.',
      about_eyebrow: 'About', about_title_1: 'A quiet eye.', about_title_2: 'A precise cut.', about_lead: 'I am Hazem Amro - a filmmaker and video editor based in Amman, Jordan. I believe a good film does not show everything; it leaves room for the viewer to feel.', about_p1: 'My work moves between directing, editing, color, and sound. I care about small details: a pause before a cut, a tone that shifts a feeling, a frame that breathes.', about_p2: 'Whether it is a documentary, a brand film, or a music video - the goal is one: a real story, told honestly.',
      about_quote: 'The best cut is the one you do not notice - but you feel.', about_cap1: 'On set - Amman', about_cap2: 'Story before spectacle', about_sig_role: 'Filmmaker / Editor',
      contact_eyebrow: 'Contact', contact_title_1: 'Let us make something', contact_title_2: 'worth watching.', contact_lead: 'Have a project, an idea, or just a feeling you want to turn into a film? Send a message and I will get back to you soon.', contact_direct: 'Or reach out directly', contact_avail: 'Available for freelance projects & collaborations',
      form_name: 'Name', form_name_ph: 'Your name', form_email: 'Email', form_email_ph: 'name@example.com', form_type: 'Project type', form_type_0: 'Choose a type...', form_type_1: 'Directing / Scenario', form_type_2: 'Video editing', form_type_3: 'Color grading', form_type_4: 'Sound design', form_type_5: 'Full project', form_msg: 'About the project', form_msg_ph: 'Tell me about the idea, timeline, and what you need...', form_note: 'By sending, I will reply to your email directly.', form_submit: 'Send message',
      scroll_down: 'Scroll down',
      process_eyebrow: 'How it comes together'
    },
    ar: {
      loader_label: '\u0646\u062d\u0645\u0651\u0644 \u0627\u0644\u062a\u062c\u0631\u0628\u0629',
      cursor_view: '\u0634\u0627\u0647\u062f',
      menu_open: '\u0641\u062a\u062d \u0627\u0644\u0642\u0627\u0626\u0645\u0629',
      menu_close: '\u0625\u063a\u0644\u0627\u0642 \u0627\u0644\u0642\u0627\u0626\u0645\u0629',
      nav_aria: '\u0627\u0644\u062a\u0646\u0642\u0644 \u0627\u0644\u0631\u0626\u064a\u0633\u064a',
      nav_work: '\u0627\u0644\u0623\u0639\u0645\u0627\u0644',
      nav_services: '\u0627\u0644\u062e\u062f\u0645\u0627\u062a',
      nav_about: '\u0645\u0646 \u0623\u0646\u0627',
      nav_contact: '\u062a\u0648\u0627\u0635\u0644',
      nav_cta: '\u0627\u0628\u062f\u0623 \u0645\u0634\u0631\u0648\u0639\u064b\u0627',
      hero_eyebrow: '\u0635\u0627\u0646\u0639 \u0623\u0641\u0644\u0627\u0645 \u0648\u0645\u0648\u0646\u062a\u064a\u0631 \u2014 \u0639\u0645\u0651\u0627\u0646\u060c \u0627\u0644\u0623\u0631\u062f\u0646',
      hero_chapter_label: '\u0645\u0642\u062f\u0645\u0629',
      hero_title_1: '\u0623\u062d\u0648\u0651\u0644 \u0627\u0644\u0644\u062d\u0638\u0629',
      hero_title_2: '\u0625\u0644\u0649 \u0625\u062d\u0633\u0627\u0633.',
      hero_lead_1: '\u0623\u0646\u0627 \u062d\u0627\u0632\u0645 \u0639\u0645\u0631\u0648\u060c \u0635\u0627\u0646\u0639 \u0623\u0641\u0644\u0627\u0645 \u0648\u0645\u0648\u0646\u062a\u064a\u0631 \u0645\u0646 \u0639\u0645\u0651\u0627\u0646. \u0623\u0635\u0646\u0639 \u0623\u0641\u0644\u0627\u0645\u064b\u0627 \u0628\u0625\u064a\u0642\u0627\u0639 \u0648\u0645\u0632\u0627\u062c \u0648\u0646\u064a\u0629 \u0648\u0627\u0636\u062d\u0629\u060c',
      hero_lead_2: '\u0648\u0623\u0634\u0643\u0651\u0644 \u0627\u0644\u0642\u0635\u0629 \u0645\u0646 \u0627\u0644\u0644\u0642\u0637\u0629 \u0627\u0644\u0623\u0648\u0644\u0649 \u062d\u062a\u0649 \u0627\u0644\u0642\u0637\u0639 \u0627\u0644\u0646\u0647\u0627\u0626\u064a.',
      hero_watch: '\u0634\u0627\u0647\u062f \u0627\u0644\u0634\u0648\u0631\u064a\u0644',
      hero_view_projects: '\u0634\u0627\u0647\u062f \u0627\u0644\u0623\u0639\u0645\u0627\u0644',
      stat_projects: '\u0645\u0634\u0627\u0631\u064a\u0639',
      stat_years: '\u0633\u0646\u0648\u0627\u062a \u062e\u0628\u0631\u0629',
      stat_story: '\u0642\u0635\u0629 \u0623\u0648\u0644\u064b\u0627',
      hero_play_reel: '\u062a\u0634\u063a\u064a\u0644 \u0627\u0644\u0634\u0648\u0631\u064a\u0644',
      now_playing: '\u064a\u064f\u0639\u0631\u0636 \u0627\u0644\u0622\u0646',
      chapter_1_title: '\u0627\u0644\u0634\u0648\u0631\u064a\u0644',
      chapter_1_desc: '\u0644\u0645\u062d\u0629 \u0633\u0631\u064a\u0639\u0629 \u0639\u0646 \u0627\u0644\u0625\u064a\u0642\u0627\u0639 \u0648\u0627\u0644\u0645\u0632\u0627\u062c \u0648\u0627\u0644\u0642\u0635\u0635 \u0627\u0644\u062a\u064a \u0623\u062d\u0628 \u0633\u0631\u062f\u0647\u0627.',
      chapter_intro: '\u0627\u0644\u0645\u0642\u062f\u0645\u0629',
      chapter_work: '\u0627\u0644\u0623\u0639\u0645\u0627\u0644',
      chapter_services: '\u0627\u0644\u062e\u062f\u0645\u0627\u062a',
      chapter_contact: '\u062a\u0648\u0627\u0635\u0644',
      chapter_2_title: '\u0623\u0639\u0645\u0627\u0644 \u0645\u062e\u062a\u0627\u0631\u0629',
      chapter_2_desc: '\u0645\u062e\u062a\u0627\u0631\u0627\u062a \u0645\u0646 \u0623\u0639\u0645\u0627\u0644 \u0648\u0623\u0641\u0644\u0627\u0645 \u0635\u064f\u0646\u0639\u062a \u0628\u0639\u0646\u0627\u064a\u0629.',
      chapter_3_title: '\u0645\u0627\u0630\u0627 \u0623\u0642\u062f\u0651\u0645',
      chapter_3_desc: '\u0645\u0646 \u0627\u0644\u062a\u0635\u0648\u064a\u0631 \u062d\u062a\u0649 \u0627\u0644\u062a\u0633\u0644\u064a\u0645 \u0627\u0644\u0646\u0647\u0627\u0626\u064a\u060c \u0628\u0648\u0636\u0648\u062d \u0648\u062d\u0650\u0631\u0641\u0629.',
      chapter_4_title: '\u062e\u0644\u0651\u064a\u0646\u0627 \u0646\u062d\u0643\u064a',
      chapter_4_desc: '\u0639\u0646\u062f\u0643 \u0641\u0643\u0631\u0629\u061f \u062e\u0644\u0651\u064a\u0646\u0627 \u0646\u062d\u0648\u0651\u0644\u0647\u0627 \u0644\u0645\u0634\u0647\u062f \u062d\u0642\u064a\u0642\u064a.',
      scroll: '\u0645\u0631\u0651\u0631',
      works_eyebrow: '\u0623\u0639\u0645\u0627\u0644 \u0645\u062e\u062a\u0627\u0631\u0629',
      works_title_1: '\u0644\u0642\u0637\u0627\u062a',
      works_title_2: '\u062a\u062a\u0631\u0643 \u0623\u062b\u0631\u064b\u0627.',
      works_lead: '\u0645\u062e\u062a\u0627\u0631\u0627\u062a \u0645\u0646 \u0645\u0634\u0627\u0631\u064a\u0639 \u0648\u062b\u0627\u0626\u0642\u064a\u0629 \u0648\u062a\u062c\u0627\u0631\u064a\u0629 \u0648\u0645\u0648\u0633\u064a\u0642\u064a\u0629. \u0643\u0644 \u0639\u0645\u0644 \u0645\u0628\u0646\u064a \u0639\u0644\u0649 \u0645\u0632\u0627\u062c \u0648\u0627\u0636\u062d \u0648\u0642\u0635\u0629 \u0645\u062d\u0633\u0648\u0633\u0629.',
      filter_all: '\u0627\u0644\u0643\u0644', filter_doc: '\u0648\u062b\u0627\u0626\u0642\u064a', filter_commercial: '\u0625\u0639\u0644\u0627\u0646\u064a', filter_music: '\u0645\u0648\u0633\u064a\u0642\u064a', filter_narrative: '\u062f\u0631\u0627\u0645\u064a',
      play: '\u062a\u0634\u063a\u064a\u0644',
      services_eyebrow: '\u0627\u0644\u062e\u062f\u0645\u0627\u062a',
      services_title_1: '\u062d\u0650\u0631\u0641\u0629 \u062a\u064f\u0635\u0646\u0639',
      services_title_2: '\u0628\u062f\u0642\u0629.',
      services_lead: '\u0645\u0646 \u0627\u0644\u0641\u0643\u0631\u0629 \u0627\u0644\u0623\u0648\u0644\u0649 \u062d\u062a\u0649 \u0627\u0644\u062a\u0633\u0644\u064a\u0645 \u0627\u0644\u0646\u0647\u0627\u0626\u064a. \u0623\u0639\u0645\u0644 \u0628\u0639\u0646\u0627\u064a\u0629 \u0641\u064a \u0643\u0644 \u0645\u0631\u062d\u0644\u0629 \u0644\u062a\u0635\u0644 \u0627\u0644\u0642\u0635\u0629 \u0628\u0645\u0639\u0646\u0627\u0647\u0627.',
      svc_1_title: '\u0627\u0644\u0625\u062e\u0631\u0627\u062c \u0648\u0627\u0644\u0633\u064a\u0646\u0627\u0631\u064a\u0648', svc_1_desc: '\u0628\u0646\u0627\u0621 \u0627\u0644\u0641\u0643\u0631\u0629 \u0648\u062a\u062d\u0648\u064a\u0644\u0647\u0627 \u0625\u0644\u0649 \u0631\u0624\u064a\u0629 \u0628\u0635\u0631\u064a\u0629 \u0648\u0627\u0636\u062d\u0629 \u0648\u0647\u0627\u062f\u0626\u0629: \u0645\u0639\u0627\u0644\u062c\u0629\u060c \u0633\u064a\u0646\u0627\u0631\u064a\u0648\u060c \u0625\u062d\u0633\u0627\u0633 \u0627\u0644\u0644\u0642\u0637\u0627\u062a\u060c \u0648\u062e\u0637\u0629 \u0644\u0643\u0644 \u0645\u0634\u0647\u062f.',
      svc_2_title: '\u0627\u0644\u0645\u0648\u0646\u062a\u0627\u062c', svc_2_desc: '\u0627\u0644\u0645\u0648\u0646\u062a\u0627\u062c \u0647\u0648 \u0627\u0644\u0645\u0643\u0627\u0646 \u0627\u0644\u0630\u064a \u062a\u062a\u0634\u0643\u0644 \u0641\u064a\u0647 \u0627\u0644\u0642\u0635\u0629 \u0641\u0639\u0644\u0627\u064b. \u0623\u0642\u0637\u0639 \u0639\u0644\u0649 \u0627\u0644\u0625\u064a\u0642\u0627\u0639 \u0648\u0627\u0644\u0625\u062d\u0633\u0627\u0633 \u0648\u0627\u0644\u0627\u0646\u062a\u0642\u0627\u0644 \u0627\u0644\u0633\u0644\u0633 \u0644\u064a\u0628\u0642\u0649 \u0627\u0644\u0645\u0634\u0647\u062f \u0645\u0642\u0635\u0648\u062f\u064b\u0627.',
      svc_3_title: '\u062a\u0635\u062d\u064a\u062d \u0627\u0644\u0623\u0644\u0648\u0627\u0646', svc_3_desc: '\u0627\u0644\u0644\u0648\u0646 \u0647\u0648 \u0627\u0644\u0647\u0648\u064a\u0629 \u0627\u0644\u0628\u0635\u0631\u064a\u0629 \u0627\u0644\u062a\u064a \u062a\u064f\u0643\u0645\u0644 \u0627\u0644\u0625\u062d\u0633\u0627\u0633. \u062a\u062f\u0631\u062c \u0633\u064a\u0646\u0645\u0627\u0626\u064a \u064a\u062f\u0639\u0645 \u0627\u0644\u0646\u0628\u0631\u0629\u060c \u0645\u0646 \u0627\u0644\u0628\u0627\u0631\u062f \u0625\u0644\u0649 \u0627\u0644\u062f\u0627\u0641\u0626.',
      svc_4_title: '\u062a\u0635\u0645\u064a\u0645 \u0627\u0644\u0635\u0648\u062a', svc_4_desc: '\u062a\u0646\u0638\u064a\u0641 \u0627\u0644\u062d\u0648\u0627\u0631 \u0648\u0627\u0644\u0645\u0648\u0633\u064a\u0642\u0649 \u0648\u0627\u0644\u0645\u0624\u062b\u0631\u0627\u062a. \u0627\u0644\u0635\u0648\u062a \u0646\u0635\u0641 \u0627\u0644\u062a\u062c\u0631\u0628\u0629 \u2014 \u0647\u0648 \u0645\u0627 \u064a\u0645\u0646\u062d \u0627\u0644\u0645\u0634\u0647\u062f \u062d\u064a\u0627\u062a\u0647.',
      footer_tagline: '\u0635\u0627\u0646\u0639 \u0623\u0641\u0644\u0627\u0645 \u0648\u0645\u0648\u0646\u062a\u064a\u0631 \u2014 \u0639\u0645\u0651\u0627\u0646',
      footer_note: '\u0635\u064f\u0645\u0651\u0645 \u0628\u0639\u0646\u0627\u064a\u0629 \u2014 \u0623\u0644\u0648\u0627\u0646 \u0647\u0627\u062f\u0626\u0629\u060c \u0625\u064a\u0642\u0627\u0639 \u0633\u064a\u0646\u0645\u0627\u0626\u064a\u060c \u0648\u0642\u0635\u0629 \u0641\u064a \u0643\u0644 \u0644\u0642\u0637\u0629.',
      notify_title: '\u062e\u0644\u0651\u064a\u0643 \u0639\u0644\u0649 \u062a\u0648\u0627\u0635\u0644',
      notify_text: '\u0627\u062a\u0631\u0643 \u0628\u0631\u064a\u062f\u0643 \u0647\u0646\u0627\u060c \u0648\u0628\u0645\u062c\u0631\u062f \u0645\u0627 \u062a\u0636\u063a\u0637 \u0625\u0631\u0633\u0627\u0644 \u0631\u062d \u062a\u0648\u0635\u0644\u0643 \u0631\u0633\u0627\u0644\u0629 \u0639\u0644\u0649 \u0628\u0631\u064a\u062f\u064a \u0627\u0644\u0634\u062e\u0635\u064a.',
      notify_email_label: '\u0628\u0631\u064a\u062f\u0643 \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a',
      send: '\u0625\u0631\u0633\u0627\u0644',
      back_to_top: '\u0623\u0639\u0644\u0649',
      top: '\u0623\u0639\u0644\u0649',
      finale_eyebrow: '\u0627\u0644\u0645\u0634\u0647\u062f \u0627\u0644\u0623\u062e\u064a\u0631',
      finale_title_1: '\u0643\u0644 \u0644\u0642\u0637\u0629',
      finale_title_2: '\u062a\u062a\u0631\u0643 \u0625\u062d\u0633\u0627\u0633\u064b\u0627.',
      finale_text: '\u0634\u0643\u0631\u064b\u0627 \u0644\u0644\u0645\u0634\u0627\u0647\u062f\u0629. \u0625\u0630\u0627 \u0639\u0646\u062f\u0643 \u0642\u0635\u0629 \u0641\u064a \u0628\u0627\u0644\u0643\u060c \u062e\u0644\u0651\u064a\u0646\u0627 \u0646\u0637\u0644\u0639\u0647\u0627 \u0644\u0644\u0634\u0627\u0634\u0629.',
      finale_cta: '\u0627\u0628\u062f\u0623 \u0627\u0644\u0645\u0634\u0647\u062f \u0627\u0644\u062a\u0627\u0644\u064a',
      finale_replay: '\u0627\u0644\u0639\u0648\u062f\u0629 \u0644\u0644\u0628\u062f\u0627\u064a\u0629',
      form_sending: '\u062c\u0627\u0631\u064d \u0627\u0644\u0625\u0631\u0633\u0627\u0644...',
      form_sent: '\u062a\u0645 \u0627\u0644\u0625\u0631\u0633\u0627\u0644.',
      form_error: '\u062d\u0635\u0644 \u062e\u0637\u0623 \u0623\u062b\u0646\u0627\u0621 \u0627\u0644\u0625\u0631\u0633\u0627\u0644. \u062c\u0631\u0651\u0628 \u0645\u0631\u0629 \u062b\u0627\u0646\u064a\u0629.',
      email_required: '\u0627\u0643\u062a\u0628 \u0628\u0631\u064a\u062f\u0643 \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a \u0623\u0648\u0644\u0627\u064b.',
      email_invalid: '\u062a\u0623\u0643\u062f \u0645\u0646 \u0643\u062a\u0627\u0628\u0629 \u0628\u0631\u064a\u062f \u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a \u0635\u062d\u064a\u062d.',
      theme_day: '\u062a\u0641\u0639\u064a\u0644 \u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0646\u0647\u0627\u0631\u064a',
      theme_night: '\u062a\u0641\u0639\u064a\u0644 \u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0644\u064a\u0644\u064a',
      motion_on: '\u062a\u0641\u0639\u064a\u0644 \u0627\u0644\u062d\u0631\u0643\u0629',
      motion_off: '\u062a\u0642\u0644\u064a\u0644 \u0627\u0644\u062d\u0631\u0643\u0629',
      sound_on: '\u062a\u0641\u0639\u064a\u0644 \u0627\u0644\u0635\u0648\u062a',
      sound_off: '\u0643\u062a\u0645 \u0627\u0644\u0635\u0648\u062a',
      lang_label: 'EN',
      scroll_to_works: '\u0627\u0644\u0627\u0646\u062a\u0642\u0627\u0644 \u0625\u0644\u0649 \u0642\u0633\u0645 \u0627\u0644\u0623\u0639\u0645\u0627\u0644',
      chapter_timeline: '\u0634\u0631\u064a\u0637 \u0627\u0644\u0641\u0635\u0648\u0644',
      hero_aria: '\u0627\u0644\u0645\u0642\u062f\u0645\u0629',
      scroll_down: '\u0645\u0631\u0651\u0631 \u0644\u0644\u0623\u0633\u0641\u0644',
      process_eyebrow: '\u0643\u064a\u0641 \u062a\u062a\u0634\u0643\u0651\u0644 \u0627\u0644\u062d\u0643\u0627\u064a\u0629',
      modal_close: '\u0625\u063a\u0644\u0627\u0642', modal_dialog: '\u0645\u0634\u063a\u0644 \u0627\u0644\u0641\u064a\u062f\u064a\u0648', modal_frame_title: '\u0641\u064a\u062f\u064a\u0648', modal_hint: '\u0627\u0636\u063a\u0637 ESC \u0644\u0644\u0625\u063a\u0644\u0627\u0642', modal_prev: '\u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0627\u0644\u0633\u0627\u0628\u0642', modal_next: '\u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0627\u0644\u062a\u0627\u0644\u064a',
      speed_label: '\u0627\u0644\u0633\u0631\u0639\u0629',
      works_note: '\u0628\u0639\u0636 \u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u0647\u0646\u0627 \u0623\u0645\u062b\u0644\u0629 \u0645\u0624\u0642\u062a\u0629. \u0627\u0633\u062a\u0628\u062f\u0644\u0647\u0627 \u0628\u0631\u0648\u0627\u0628\u0637 YouTube/Vimeo \u0623\u0648 \u0628\u0645\u0644\u0641\u0627\u062a\u0643 \u0627\u0644\u0645\u062d\u0644\u064a\u0629 \u062f\u0627\u062e\u0644 assets/videos/.',
      svc_1_li1: '\u062a\u0637\u0648\u064a\u0631 \u0627\u0644\u0641\u0643\u0631\u0629 \u0648\u0627\u0644\u0645\u0639\u0627\u0644\u062c\u0629', svc_1_li2: '\u0643\u062a\u0627\u0628\u0629 \u0627\u0644\u0633\u064a\u0646\u0627\u0631\u064a\u0648 \u0648\u062a\u0648\u062c\u064a\u0647 \u0627\u0644\u0645\u0634\u0647\u062f', svc_1_li3: '\u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0644\u0642\u0637\u0627\u062a \u0648\u0627\u0644\u062a\u0641\u0635\u064a\u0644',
      svc_2_li1: '\u0645\u0648\u0646\u062a\u0627\u062c \u0633\u0631\u062f\u064a \u0648\u0625\u0639\u0644\u0627\u0646\u064a', svc_2_li2: '\u0625\u064a\u0642\u0627\u0639 \u0648\u062a\u0646\u0641\u0633 \u0628\u0635\u0631\u064a', svc_2_li3: '\u062a\u0633\u0644\u064a\u0645 \u0628\u0635\u064a\u063a \u0645\u062a\u0639\u062f\u062f\u0629',
      svc_3_li1: '\u062a\u0635\u062d\u064a\u062d \u0623\u0648\u0644\u064a \u0648\u062b\u0627\u0646\u0648\u064a', svc_3_li2: '\u0628\u0646\u0627\u0621 \u0627\u0644\u0644\u0648\u0643 \u0627\u0644\u0628\u0635\u0631\u064a', svc_3_li3: '\u062a\u0633\u0644\u064a\u0645 Rec.709 / \u0644\u0644\u0648\u064a\u0628',
      svc_4_li1: '\u062a\u0646\u0638\u064a\u0641 \u0648\u0645\u0643\u0633 \u0627\u0644\u062d\u0648\u0627\u0631', svc_4_li2: '\u0645\u0624\u062b\u0631\u0627\u062a \u0635\u0648\u062a\u064a\u0629 \u0648\u0623\u062c\u0648\u0627\u0621', svc_4_li3: '\u0645\u0632\u0627\u0645\u0646\u0629 \u0627\u0644\u0645\u0648\u0633\u064a\u0642\u0649 \u0648\u0627\u0644\u0644\u0645\u0633\u0629 \u0627\u0644\u0646\u0647\u0627\u0626\u064a\u0629',
      proc_1_t: '\u0646\u0633\u0645\u0639', proc_1_d: '\u0646\u0641\u0647\u0645 \u0627\u0644\u0641\u0643\u0631\u0629 \u0648\u0627\u0644\u0625\u062d\u0633\u0627\u0633 \u0648\u0627\u0644\u0647\u062f\u0641 \u0642\u0628\u0644 \u0623\u0648\u0644 \u0644\u0642\u0637\u0629.',
      proc_2_t: '\u0646\u0634\u0643\u0644 \u0627\u0644\u0631\u0624\u064a\u0629', proc_2_d: '\u0646\u0628\u0646\u064a \u0627\u0644\u0642\u0635\u0629 \u0648\u0627\u0644\u0625\u064a\u0642\u0627\u0639 \u0648\u0627\u0644\u0627\u062a\u062c\u0627\u0647 \u0627\u0644\u0628\u0635\u0631\u064a \u062d\u062a\u0649 \u064a\u0643\u0648\u0646 \u0644\u0644\u062a\u0635\u0648\u064a\u0631 \u0631\u0648\u062d \u0648\u0627\u0636\u062d\u0629.',
      proc_3_t: '\u0646\u0642\u0635\u0651 \u0627\u0644\u0642\u0635\u0629', proc_3_d: '\u0627\u0644\u0644\u0648\u0646 \u0648\u0627\u0644\u0635\u0648\u062a \u0648\u0627\u0644\u0644\u0645\u0633\u0627\u062a \u0627\u0644\u0623\u062e\u064a\u0631\u0629 \u062a\u062c\u062a\u0645\u0639 \u0644\u062a\u0633\u0644\u064a\u0645 \u0639\u0645\u0644 \u064a\u0628\u0642\u0649 \u0641\u064a \u0627\u0644\u0630\u0627\u0643\u0631\u0629.',
      about_eyebrow: '\u0645\u0646 \u0623\u0646\u0627', about_title_1: '\u0639\u064a\u0646 \u0647\u0627\u062f\u0626\u0629.', about_title_2: '\u0648\u0642\u0637\u0639 \u062f\u0642\u064a\u0642.', about_lead: '\u0623\u0646\u0627 \u062d\u0627\u0632\u0645 \u0639\u0645\u0631\u0648 \u2014 \u0635\u0627\u0646\u0639 \u0623\u0641\u0644\u0627\u0645 \u0648\u0645\u0648\u0646\u062a\u064a\u0631 \u0645\u0646 \u0639\u0645\u0651\u0627\u0646\u060c \u0627\u0644\u0623\u0631\u062f\u0646. \u0623\u0624\u0645\u0646 \u0623\u0646 \u0627\u0644\u0641\u064a\u0644\u0645 \u0627\u0644\u062c\u064a\u062f \u0644\u0627 \u064a\u064f\u0638\u0647\u0631 \u0643\u0644 \u0634\u064a\u0621\u060c \u0628\u0644 \u064a\u062a\u0631\u0643 \u0645\u0633\u0627\u062d\u0629 \u0644\u0644\u0645\u0634\u0627\u0647\u062f \u0644\u064a\u0634\u0639\u0631.', about_p1: '\u0623\u0634\u062a\u063a\u0644 \u0628\u064a\u0646 \u0627\u0644\u0625\u062e\u0631\u0627\u062c \u0648\u0627\u0644\u0645\u0648\u0646\u062a\u0627\u062c \u0648\u0627\u0644\u0644\u0648\u0646 \u0648\u0627\u0644\u0635\u0648\u062a. \u0623\u0647\u062a\u0645 \u0628\u0627\u0644\u062a\u0641\u0627\u0635\u064a\u0644 \u0627\u0644\u0635\u063a\u064a\u0631\u0629: \u0648\u0642\u0641\u0629 \u0642\u0628\u0644 \u0627\u0644\u0642\u0637\u0639\u060c \u0646\u0628\u0631\u0629 \u062a\u063a\u064a\u0651\u0631 \u0625\u062d\u0633\u0627\u0633\u060c \u0644\u0642\u0637\u0629 \u062a\u062a\u0646\u0641\u0633.', about_p2: '\u0633\u0648\u0627\u0621 \u0643\u0627\u0646 \u0648\u062b\u0627\u0626\u0642\u064a\u064b\u0627 \u0623\u0648 \u0641\u064a\u0644\u0645 \u0639\u0644\u0627\u0645\u0629 \u062a\u062c\u0627\u0631\u064a\u0629 \u0623\u0648 \u0641\u064a\u062f\u064a\u0648 \u0645\u0648\u0633\u064a\u0642\u064a \u2014 \u0627\u0644\u0647\u062f\u0641 \u0648\u0627\u062d\u062f: \u0642\u0635\u0629 \u062d\u0642\u064a\u0642\u064a\u0629 \u062a\u064f\u062d\u0643\u0649 \u0628\u0635\u062f\u0642.',
      about_quote: '\u0623\u0641\u0636\u0644 \u0642\u0637\u0639\u0629 \u0645\u0648\u0646\u062a\u0627\u062c \u0647\u064a \u0627\u0644\u062a\u064a \u0644\u0627 \u062a\u0644\u0627\u062d\u0638\u0647\u0627 \u2014 \u0644\u0643\u0646 \u062a\u0634\u0639\u0631 \u0628\u0647\u0627.', about_cap1: '\u0641\u064a \u0627\u0644\u0645\u0648\u0642\u0639 \u2014 \u0639\u0645\u0651\u0627\u0646', about_cap2: '\u0627\u0644\u0642\u0635\u0629 \u0642\u0628\u0644 \u0627\u0644\u0627\u0633\u062a\u0639\u0631\u0627\u0636', about_sig_role: '\u0635\u0627\u0646\u0639 \u0623\u0641\u0644\u0627\u0645 / \u0645\u0648\u0646\u062a\u064a\u0631',
      contact_eyebrow: '\u062a\u0648\u0627\u0635\u0644', contact_title_1: '\u062e\u0644\u0651\u064a\u0646\u0627 \u0646\u0635\u0646\u0639 \u0634\u064a\u0626\u064b\u0627', contact_title_2: '\u064a\u0633\u062a\u062d\u0642 \u0627\u0644\u0645\u0634\u0627\u0647\u062f\u0629.', contact_lead: '\u0639\u0646\u062f\u0643 \u0645\u0634\u0631\u0648\u0639\u060c \u0641\u0643\u0631\u0629\u060c \u0623\u0648 \u062d\u062a\u0649 \u0625\u062d\u0633\u0627\u0633 \u062a\u0631\u064a\u062f \u062a\u062d\u0648\u0644\u0647 \u0644\u0641\u064a\u0644\u0645\u061f \u0623\u0631\u0633\u0644 \u0631\u0633\u0627\u0644\u0629 \u0648\u0633\u0623\u0639\u0648\u062f \u0625\u0644\u064a\u0643 \u0642\u0631\u064a\u0628\u064b\u0627.', contact_direct: '\u0623\u0648 \u062a\u0648\u0627\u0635\u0644 \u0645\u0628\u0627\u0634\u0631\u0629', contact_avail: '\u0645\u062a\u0627\u062d \u0644\u0645\u0634\u0627\u0631\u064a\u0639 \u0627\u0644\u0641\u0631\u064a\u0644\u0627\u0646\u0633 \u0648\u0627\u0644\u062a\u0639\u0627\u0648\u0646',
      form_name: '\u0627\u0644\u0627\u0633\u0645', form_name_ph: '\u0627\u0633\u0645\u0643', form_email: '\u0627\u0644\u0628\u0631\u064a\u062f \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a', form_email_ph: 'name@example.com', form_type: '\u0646\u0648\u0639 \u0627\u0644\u0645\u0634\u0631\u0648\u0639', form_type_0: '\u0627\u062e\u062a\u0631 \u0646\u0648\u0639 \u0627\u0644\u0645\u0634\u0631\u0648\u0639...', form_type_1: '\u0625\u062e\u0631\u0627\u062c / \u0633\u064a\u0646\u0627\u0631\u064a\u0648', form_type_2: '\u0645\u0648\u0646\u062a\u0627\u062c \u0641\u064a\u062f\u064a\u0648', form_type_3: '\u062a\u0644\u0648\u064a\u0646 (Color Grading)', form_type_4: '\u062a\u0635\u0645\u064a\u0645 \u0635\u0648\u062a', form_type_5: '\u0645\u0634\u0631\u0648\u0639 \u0643\u0627\u0645\u0644', form_msg: '\u0639\u0646 \u0627\u0644\u0645\u0634\u0631\u0648\u0639', form_msg_ph: '\u0627\u062d\u0643\u0650 \u0644\u064a \u0639\u0646 \u0627\u0644\u0641\u0643\u0631\u0629\u060c \u0627\u0644\u0645\u062f\u0629\u060c \u0648\u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u0627\u0644\u062a\u064a \u062a\u0631\u064a\u062f\u0647\u0627...', form_note: '\u0628\u0627\u0644\u0625\u0631\u0633\u0627\u0644\u060c \u0633\u064a\u062a\u0645 \u0627\u0644\u0631\u062f \u0639\u0644\u0649 \u0628\u0631\u064a\u062f\u0643 \u0645\u0628\u0627\u0634\u0631\u0629.', form_submit: '\u0623\u0631\u0633\u0644 \u0627\u0644\u0631\u0633\u0627\u0644\u0629'
    }
  };
  function t(key) {
    return (I18N[APP.lang] && I18N[APP.lang][key]) || (I18N.en && I18N.en[key]) || key;
  }

  /* =========================================
   * 0b. LANGUAGE / THEME / MOTION / SOUND
   * ========================================= */
  function applyLanguage(lang) {
    APP.lang = (lang === 'ar') ? 'ar' : 'en';
    var isAr = APP.lang === 'ar';
    document.documentElement.lang = isAr ? 'ar' : 'en';
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';

    qsa('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var val = t(key);
      if (val) el.textContent = val;
    });
    qsa('[data-i18n-aria]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      var val = t(key);
      if (val) el.setAttribute('aria-label', val);
    });
    qsa('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      var val = t(key);
      if (val) el.setAttribute('placeholder', val);
    });

    var langText = document.getElementById('langToggleText');
    if (langText) langText.textContent = t('lang_label');

    // update html title/description
    if (isAr) {
      document.title = 'حازم عمرو | صانع أفلام ومونتير';
      var meta = qs('meta[name="description"]');
      if (meta) meta.setAttribute('content', 'حازم عمرو — صانع أفلام ومونتير من عمّان. إخراج، مونتاج، تلوين، وتصميم صوت برؤية سينمائية هادئة.');
    } else {
      document.title = 'Hazem Amro | Filmmaker & Video Editor';
      var meta2 = qs('meta[name="description"]');
      if (meta2) meta2.setAttribute('content', 'Hazem Amro — Filmmaker and video editor based in Amman. Directing, editing, color, and sound with a calm cinematic eye.');
    }

    // update dynamic labels
    refreshToggleLabels();
    // update chapter card text based on active chapter
    syncChapterCardLanguage();
    // menu toggle label
    var menuToggle = document.getElementById('menuToggle');
    if (menuToggle) {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-label', expanded ? t('menu_close') : t('menu_open'));
    }
  }

  function syncChapterCardLanguage() {
    var active = qs('.chapter-item.is-active');
    var titleEl = document.getElementById('heroChapterTitle');
    var descEl = document.getElementById('heroChapterDesc');
    if (!active || !titleEl || !descEl) return;
    var idx = active.getAttribute('data-chapter-index');
    var tKey = 'chapter_' + (Number(idx) + 1) + '_title';
    var dKey = 'chapter_' + (Number(idx) + 1) + '_desc';
    titleEl.textContent = t(tKey);
    descEl.textContent = t(dKey);
  }

  function refreshToggleLabels() {
    var themeBtn = document.getElementById('themeToggle');
    var motionBtn = document.getElementById('motionToggle');
    var soundBtn = document.getElementById('soundToggle');
    var langBtn = document.getElementById('langToggle');
    if (themeBtn) {
      var isLight = APP.theme === 'light';
      themeBtn.setAttribute('aria-label', isLight ? t('theme_night') : t('theme_day'));
      themeBtn.setAttribute('title', isLight ? t('theme_night') : t('theme_day'));
      themeBtn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
    }
    if (motionBtn) {
      motionBtn.setAttribute('aria-label', APP.motion ? t('motion_off') : t('motion_on'));
      motionBtn.setAttribute('title', APP.motion ? t('motion_off') : t('motion_on'));
      motionBtn.setAttribute('aria-pressed', APP.motion ? 'true' : 'false');
    }
    if (soundBtn) {
      soundBtn.setAttribute('aria-label', APP.sound ? t('sound_off') : t('sound_on'));
      soundBtn.setAttribute('title', APP.sound ? t('sound_off') : t('sound_on'));
      soundBtn.setAttribute('aria-pressed', APP.sound ? 'true' : 'false');
      soundBtn.classList.toggle('is-muted', !APP.sound);
    }
    if (langBtn) {
      langBtn.setAttribute('aria-label', APP.lang === 'ar' ? 'Switch to English' : 'Switch to Arabic');
      langBtn.setAttribute('title', APP.lang === 'ar' ? 'English' : 'Arabic');
    }
  }

  function applyTheme(theme) {
    APP.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', APP.theme);
    var meta = qs('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', APP.theme === 'light' ? '#EDF4F6' : '#07121B');
    refreshToggleLabels();
    try { localStorage.setItem('site-theme', APP.theme); } catch (e) {}
  }

  function applyMotion(enabled) {
    APP.motion = !!enabled;
    document.documentElement.setAttribute('data-motion', APP.motion ? 'on' : 'off');
    refreshToggleLabels();
    try { localStorage.setItem('site-motion', APP.motion ? 'on' : 'off'); } catch (e) {}
  }

  function ensureAudio() {
    if (APP.audioCtx) return APP.audioCtx;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    APP.audioCtx = new Ctx();
    return APP.audioCtx;
  }

  function playUiSound(type) {
    if (!APP.sound) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    if (ctx.state === 'suspended') { ctx.resume().catch(function(){}); }
    try {
      var now = ctx.currentTime;
      var master = ctx.createGain();
      master.connect(ctx.destination);
      master.gain.setValueAtTime(0.0001, now);

      function tone(freq, endFreq, dur, vol, wave, when, detune) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = wave || 'sine';
        osc.frequency.setValueAtTime(freq, when);
        if (endFreq && endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40,endFreq), when + dur);
        if (detune) osc.detune.setValueAtTime(detune, when);
        g.gain.setValueAtTime(0.0001, when);
        g.gain.exponentialRampToValueAtTime(vol, when + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
        osc.connect(g); g.connect(master);
        osc.start(when); osc.stop(when + dur + 0.02);
      }

      if (type === 'click') {
        // cinematic soft click / tick
        master.gain.setValueAtTime(1, now);
        tone(1200, 420, 0.045, 0.035, 'triangle', now, 0);
        tone(220, 90, 0.09, 0.05, 'sine', now, 0);
      } else if (type === 'hover') {
        master.gain.setValueAtTime(1, now);
        tone(520, 760, 0.05, 0.012, 'sine', now, 0);
      } else if (type === 'open') {
        master.gain.setValueAtTime(1, now);
        tone(180, 320, 0.18, 0.03, 'sine', now, 0);
        tone(420, 640, 0.12, 0.012, 'triangle', now + 0.02, 0);
      } else if (type === 'close') {
        master.gain.setValueAtTime(1, now);
        tone(320, 140, 0.12, 0.02, 'sine', now, 0);
      } else if (type === 'intro') {
        // cinematic intro swell (page load reveal)
        master.gain.setValueAtTime(0.0001, now);
        master.gain.exponentialRampToValueAtTime(0.9, now + 0.08);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
        var osc1 = ctx.createOscillator();
        var osc2 = ctx.createOscillator();
        var g1 = ctx.createGain(); var g2 = ctx.createGain();
        var filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, now);
        filter.frequency.exponentialRampToValueAtTime(2200, now + 0.35);
        filter.frequency.exponentialRampToValueAtTime(500, now + 1.0);
        osc1.type = 'sine'; osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(110, now);
        osc1.frequency.exponentialRampToValueAtTime(164.81, now + 0.9); // subtle rise
        osc2.frequency.setValueAtTime(220, now);
        osc2.frequency.exponentialRampToValueAtTime(329.63, now + 0.9);
        g1.gain.setValueAtTime(0.0001, now);
        g1.gain.exponentialRampToValueAtTime(0.07, now + 0.12);
        g1.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
        g2.gain.setValueAtTime(0.0001, now);
        g2.gain.exponentialRampToValueAtTime(0.018, now + 0.16);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
        osc1.connect(g1); osc2.connect(g2);
        g1.connect(filter); g2.connect(filter); filter.connect(master);
        osc1.start(now); osc2.start(now + 0.02);
        osc1.stop(now + 1.1); osc2.stop(now + 1.1);
      } else {
        master.gain.setValueAtTime(1, now);
        tone(300, 520, 0.07, 0.015, 'triangle', now, 0);
      }
    } catch (e) {}
  }

  function initPreferences() {
    var savedTheme = null, savedLang = null, savedMotion = null, savedSound = null;
    try {
      savedTheme = localStorage.getItem('site-theme');
      savedLang = localStorage.getItem('site-lang');
      savedMotion = localStorage.getItem('site-motion');
      savedSound = localStorage.getItem('site-sound');
    } catch (e) {}

    // Default language: Arabic if browser language is Arabic, otherwise English
    var browserLang = (navigator.language || '').toLowerCase();
    var defaultLang = browserLang.indexOf('ar') === 0 ? 'ar' : 'en';
    applyTheme(savedTheme || 'dark');
    applyMotion(savedMotion ? savedMotion === 'on' : !prefersReducedMotion.matches);
    APP.sound = savedSound === 'on';
    refreshToggleLabels();
    applyLanguage(savedLang || defaultLang);

    var langBtn = document.getElementById('langToggle');
    var themeBtn = document.getElementById('themeToggle');
    var motionBtn = document.getElementById('motionToggle');
    var soundBtn = document.getElementById('soundToggle');

    if (langBtn) langBtn.addEventListener('click', function () {
      applyLanguage(APP.lang === 'ar' ? 'en' : 'ar');
      try { localStorage.setItem('site-lang', APP.lang); } catch (e) {}
      playUiSound('click');
    });
    if (themeBtn) themeBtn.addEventListener('click', function () {
      applyTheme(APP.theme === 'dark' ? 'light' : 'dark');
      playUiSound('click');
    });
    if (motionBtn) motionBtn.addEventListener('click', function () {
      applyMotion(!APP.motion);
      try { document.dispatchEvent(new CustomEvent('site:motionchange')); } catch(e) {}
      playUiSound('click');
    });
    if (soundBtn) soundBtn.addEventListener('click', function () {
      APP.sound = !APP.sound;
      refreshToggleLabels();
      try { localStorage.setItem('site-sound', APP.sound ? 'on' : 'off'); } catch (e) {}
      if (APP.sound) playUiSound('click');
    });

    // UI sound on key interactive elements
    document.addEventListener('click', function (e) {
      var el = e.target.closest('a, button, .filter-btn, .chapter-item');
      if (!el) return;
      if (el.id === 'soundToggle') return;
      playUiSound('click');
    }, true);
  }

  /* =========================================
   * 1. CINEMA LOADER (MUST NEVER HANG)
   * ========================================= */
  var loaderHidden = false;

  function hideLoader() {
    if (loaderHidden) return;
    var loader = document.getElementById('cinemaLoader');
    if (!loader) {
      loaderHidden = true;
      return;
    }
    loaderHidden = true;
    loader.classList.add('is-hidden');
    // Cinematic intro sound: browsers may block audio before user gesture.
    try {
      if (APP.sound && !APP.introSoundPlayed) {
        var _ctx = ensureAudio();
        if (_ctx && _ctx.state === 'running') {
          APP.introSoundPlayed = true;
          playUiSound('intro');
        } else {
          APP.introSoundPending = true;
        }
      } else {
        APP.introSoundPending = true;
      }
    } catch (e) {}

    // After transition, set display:none as required.
    var done = false;
    function finalize() {
      if (done) return;
      done = true;
      loader.style.display = 'none';
    }

    loader.addEventListener('transitionend', function (e) {
      if (e.target === loader && (e.propertyName === 'opacity' || e.propertyName === 'visibility')) {
        finalize();
      }
    }, { once: true });

    // Fallback in case transitionend doesn't fire
    setTimeout(finalize, 700);
  }

  function initLoader() {
    var loader = document.getElementById('cinemaLoader');
    var bar = document.getElementById('loaderBarFill');
    var timecode = document.getElementById('loaderTimecode');
    var progress = 0;
    var start = Date.now();
    var duration = 1400; // visual progress duration

    // Animate loader bar/timecode lightly (cosmetic only)
    function tickLoader() {
      if (loaderHidden) return;
      var elapsed = Date.now() - start;
      progress = clamp((elapsed / duration) * 100, 0, 100);
      if (bar) bar.style.width = progress + '%';
      if (timecode) {
        // Simulate a timecode counting up
        var totalFrames = Math.floor((elapsed / 1000) * 24);
        var ff = String(totalFrames % 24).padStart(2, '0');
        var ss = String(Math.floor(totalFrames / 24) % 60).padStart(2, '0');
        var mm = String(Math.floor(totalFrames / (24 * 60)) % 60).padStart(2, '0');
        var hh = '00';
        timecode.textContent = hh + ':' + mm + ':' + ss + ':' + ff;
      }
      if (progress < 100 && !loaderHidden) {
        window.requestAnimationFrame(tickLoader);
      }
    }

    if (!prefersReducedMotion.matches) {
      window.requestAnimationFrame(tickLoader);
    } else {
      if (bar) bar.style.width = '100%';
      if (timecode) timecode.textContent = '00:00:01:12';
    }

    // Hide triggers: DOMContentLoaded, load, and safety timeout 2500ms
    if (document.readyState === 'complete') {
      // Page already loaded
      setTimeout(hideLoader, 250);
    } else {
      window.addEventListener('load', function () { hideLoader(); }, { once: true });
    }

    if (document.readyState === 'interactive' || document.readyState === 'complete') {
      setTimeout(hideLoader, 900);
    } else {
      document.addEventListener('DOMContentLoaded', function () {
        setTimeout(hideLoader, 900);
      }, { once: true });
    }

    // Safety max timeout (required): 2500ms
    setTimeout(hideLoader, 2500);
  }

  // Run loader init immediately (top-level, independent)
  try {
    initLoader();
  } catch (e) {
    // Absolute fallback: never hang
    hideLoader();
  }

  /* =========================================
   * 2. READING PROGRESS BAR
   * ========================================= */
  function initReadingProgress() {
    var bar = document.getElementById('readingProgressBar');
    var head = document.getElementById('readingProgressHead');
    if (!bar) return;
    function update() {
      var doc = document.documentElement;
      var scrollTop = window.pageYOffset || doc.scrollTop || 0;
      var scrollHeight = doc.scrollHeight - doc.clientHeight;
      var percent = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      var pct = clamp(percent, 0, 100);
      bar.style.width = pct + '%';
      if (head) head.style.left = pct + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* =========================================
   * 3. HEADER (scroll + mobile nav)
   * ========================================= */
  function initHeader() {
    var header = document.getElementById('siteHeader');
    var toggle = document.getElementById('menuToggle');
    var nav = document.getElementById('mainNav');
    var navLinks = qsa('[data-nav-link]');

    function onScroll() {
      if (!header) return;
      if (window.scrollY > 10) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    function openNav() {
      if (!nav || !toggle) return;
      nav.classList.add('is-open');
      toggle.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', t('menu_open'));
      document.body.classList.add('nav-open');
    }

    function closeNav() {
      if (!nav || !toggle) return;
      nav.classList.remove('is-open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'فتح القائمة');
      document.body.classList.remove('nav-open');
    }

    if (toggle) {
      toggle.addEventListener('click', function () {
        var isOpen = nav && nav.classList.contains('is-open');
        if (isOpen) closeNav(); else openNav();
      });
    }

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        closeNav();
      });
    });

    // Close nav on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) {
        closeNav();
        safeFocus(toggle);
      }
    });

    // Reset nav state on desktop resize
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 980) {
          closeNav();
        }
      }, 100);
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Active link on scroll (simple)
    var sections = qsa('section[id]');
    function updateActiveLink() {
      var offset = 140;
      var currentId = '';
      sections.forEach(function (section) {
        var top = section.offsetTop - offset;
        var bottom = top + section.offsetHeight;
        if (window.scrollY >= top && window.scrollY < bottom) {
          currentId = section.id;
        }
      });
      navLinks.forEach(function (link) {
        var href = link.getAttribute('href') || '';
        var match = href.charAt(0) === '#' && href.slice(1) === currentId;
        link.classList.toggle('is-active', match);
      });
    }
    window.addEventListener('scroll', updateActiveLink, { passive: true });
    updateActiveLink();
  }

  /* =========================================
   * 4. CUSTOM CINEMATIC CURSOR (pointer:fine only)
   * ========================================= */
  function initCursor() {
    var finePointer = window.matchMedia('(pointer: fine)');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var dot = document.getElementById('cursorDot');
    var ring = document.getElementById('cursorRing');

    if (!dot || !ring) return;
    if (!finePointer.matches || reduceMotion.matches) return;

    var mouseX = window.innerWidth / 2;
    var mouseY = window.innerHeight / 2;
    var ringX = mouseX;
    var ringY = mouseY;
    var rafId = null;
    var isActive = false;
    var isVisible = false;
    var isPressed = false;

    function setVisible(visible) {
      if (visible) {
        if (!isActive) {
          isActive = true;
          document.body.classList.add('cursor-active');
          // Snap ring to the current pointer position on first reveal to avoid a jump.
          ringX = mouseX;
          ringY = mouseY;
        }
        document.body.classList.remove('cursor-hidden');
        isVisible = true;
      } else {
        document.body.classList.add('cursor-hidden');
        isVisible = false;
      }
    }

    function clearHoverStates() {
      document.body.classList.remove('cursor-hover', 'cursor-view', 'cursor-text', 'cursor-press');
    }

    function render() {
      // Smooth ring follow for a cinematic feel; dot stays snappy.
      var ease = 0.22;
      ringX += (mouseX - ringX) * ease;
      ringY += (mouseY - ringY) * ease;

      // Snap when very close to avoid endless sub-pixel drift.
      if (Math.abs(mouseX - ringX) < 0.2) ringX = mouseX;
      if (Math.abs(mouseY - ringY) < 0.2) ringY = mouseY;

      var dotScale = isPressed ? 0.78 : 1;
      var ringScale = isPressed ? 0.9 : 1;

      dot.style.transform = 'translate3d(' + mouseX + 'px,' + mouseY + 'px,0) scale(' + dotScale + ')';
      ring.style.transform = 'translate3d(' + ringX + 'px,' + ringY + 'px,0) scale(' + ringScale + ')';

      rafId = window.requestAnimationFrame(render);
    }

    function isTextField(target) {
      if (!target || !target.closest) return false;
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return true;
      var el = target.closest('[contenteditable]');
      return !!(el && el.getAttribute('contenteditable') !== 'false');
    }

    function updateHoverState(target) {
      if (!target || !target.closest) {
        document.body.classList.remove('cursor-hover', 'cursor-view', 'cursor-text');
        return;
      }

      // Keep native cursor behavior on form/text fields for usability.
      if (isTextField(target)) {
        document.body.classList.add('cursor-text');
        document.body.classList.remove('cursor-hover', 'cursor-view');
        return;
      }

      var viewTarget = target.closest('[data-cursor="view"], .work-card__media, .hero__reel-btn');
      var hoverTarget = target.closest('a, button, [role="button"], .filter-btn, .chapter-item, label, summary');

      document.body.classList.remove('cursor-text');

      if (viewTarget) {
        document.body.classList.add('cursor-view');
        document.body.classList.remove('cursor-hover');
      } else if (hoverTarget) {
        document.body.classList.add('cursor-hover');
        document.body.classList.remove('cursor-view');
      } else {
        document.body.classList.remove('cursor-hover', 'cursor-view');
      }
    }

    function onMouseMove(e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isVisible) setVisible(true);
    }

    function onMouseOver(e) {
      if (!isVisible) setVisible(true);
      updateHoverState(e.target);
    }

    function onMouseDown() {
      isPressed = true;
      document.body.classList.add('cursor-press');
    }

    function onMouseUp() {
      isPressed = false;
      document.body.classList.remove('cursor-press');
    }

    function onMouseLeave(e) {
      // Hide only when the pointer actually leaves the document/window.
      if (!e.relatedTarget && !e.toElement) {
        setVisible(false);
        clearHoverStates();
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        setVisible(false);
        clearHoverStates();
      }
    }

    // Initial state: hidden until first real pointer movement.
    document.body.classList.add('cursor-hidden');

    document.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseover', onMouseOver, { passive: true });
    document.addEventListener('mousedown', onMouseDown, { passive: true });
    document.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('mouseout', onMouseLeave);
    window.addEventListener('blur', function () {
      setVisible(false);
      clearHoverStates();
    });
    window.addEventListener('focus', function () {
      // Will become visible on next mousemove; keep hidden to avoid ghost cursor.
    });
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Start render loop
    rafId = window.requestAnimationFrame(render);

    // If pointer type or motion preference changes, stop gracefully.
    function handlePreferenceChange() {
      if (!finePointer.matches || reduceMotion.matches) {
        clearHoverStates();
        document.body.classList.remove('cursor-active', 'cursor-hidden');
        if (rafId) window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    if (finePointer.addEventListener) {
      finePointer.addEventListener('change', handlePreferenceChange);
      reduceMotion.addEventListener('change', handlePreferenceChange);
    } else if (finePointer.addListener) {
      finePointer.addListener(handlePreferenceChange);
      reduceMotion.addListener(handlePreferenceChange);
    }
  }

  /* =========================================
   * 5. HERO CHAPTERS / TIMECODE BAR
   * ========================================= */
  function initChapters() {
    var items = qsa('.chapter-item[data-chapter-target]');
    var progress = document.getElementById('chapterProgress');
    var heroTitle = document.getElementById('heroChapterTitle');
    var heroDesc = document.getElementById('heroChapterDesc');
    var heroTime = document.getElementById('heroLiveTimecode');
    if (!items.length) return;

    function setActive(index, opts) {
      var options = opts || {};
      items.forEach(function (item, i) {
        var isActive = i === index;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      var active = items[index];
      if (!active) return;

      if (progress) {
        var pct = ((index) / Math.max(items.length - 1, 1)) * 100;
        progress.style.width = pct + '%';
      }

      var idx = Number(active.getAttribute('data-chapter-index') || index || 0);
      if (heroTitle) heroTitle.textContent = t('chapter_' + (idx + 1) + '_title');
      if (heroDesc) heroDesc.textContent = t('chapter_' + (idx + 1) + '_desc');
      if (heroTime && active.dataset.chapterTime) heroTime.textContent = active.dataset.chapterTime;

      if (options.scroll) {
        var targetId = active.getAttribute('data-chapter-target');
        var target = targetId ? document.getElementById(targetId) : null;
        if (target) {
          var header = document.getElementById('siteHeader');
          var headerH = header ? header.offsetHeight : 84;
          var top = target.getBoundingClientRect().top + window.pageYOffset - headerH - 16;
          var behavior = prefersReducedMotion.matches ? 'auto' : 'smooth';
          window.scrollTo({ top: Math.max(top, 0), behavior: behavior });
        }
      }
    }

    items.forEach(function (item, index) {
      item.addEventListener('click', function () {
        setActive(index, { scroll: true });
      });
    });

    // Update chapter active state on scroll (maps to sections)
    var sectionIds = ['hero', 'works', 'services', 'contact'];
    function syncChapterOnScroll() {
      var offset = 180;
      var activeIndex = 0;
      sectionIds.forEach(function (id, index) {
        var el = document.getElementById(id);
        if (!el) return;
        var rect = el.getBoundingClientRect();
        if (rect.top <= offset && rect.bottom > offset) {
          activeIndex = index;
        }
      });

      items.forEach(function (item, i) {
        var isActive = i === activeIndex;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      var active = items[activeIndex];
      if (active) {
        if (progress) {
          var pct = (activeIndex / Math.max(items.length - 1, 1)) * 100;
          progress.style.width = pct + '%';
        }
        if (heroTitle && active.dataset.chapterTitle) heroTitle.textContent = active.dataset.chapterTitle;
        if (heroDesc && active.dataset.chapterDesc) heroDesc.textContent = active.dataset.chapterDesc;
        if (heroTime && active.dataset.chapterTime) heroTime.textContent = active.dataset.chapterTime;
      }
    }

    window.addEventListener('scroll', syncChapterOnScroll, { passive: true });
    setActive(0, { scroll: false });
  }

  /* =========================================
   * 6. WORKS FILTER
   * ========================================= */
  function initWorksFilter() {
    var buttons = qsa('.filter-btn[data-filter]');
    var cards = qsa('.work-card[data-category]');
    if (!buttons.length || !cards.length) return;

    function applyFilter(filter) {
      cards.forEach(function (card) {
        var category = card.getAttribute('data-category');
        var match = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !match);
        card.setAttribute('aria-hidden', match ? 'false' : 'true');
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter') || 'all';
        buttons.forEach(function (b) {
          var isActive = b === btn;
          b.classList.toggle('is-active', isActive);
          b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
        applyFilter(filter);
      });

      // Keyboard support for arrow navigation (optional enhancement)
      btn.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        var currentIndex = buttons.indexOf(btn);
        var nextIndex;
        if (e.key === 'ArrowRight') {
          // In RTL, ArrowRight moves visually right but logically previous in the list
          nextIndex = currentIndex - 1;
        } else {
          nextIndex = currentIndex + 1;
        }
        if (nextIndex < 0) nextIndex = buttons.length - 1;
        if (nextIndex >= buttons.length) nextIndex = 0;
        buttons[nextIndex].focus();
      });
    });

    applyFilter('all');
  }

  /* =========================================
   /* =========================================
  /* =========================================
   * 6b. COLOR GRADING BEFORE/AFTER SLIDER
   * ========================================= */
  function initCompareSlider() {
    var range = document.getElementById('compareRange');
    var before = document.getElementById('compareBefore');
    var handle = document.getElementById('compareHandle');
    var value = document.getElementById('compareValue');
    if (!range || !before || !handle) return;

    function setPos(pct) {
      pct = Math.min(100, Math.max(0, Number(pct) || 0));
      before.style.width = pct + '%';
      handle.style.left = pct + '%';
      if (value) value.textContent = Math.round(pct) + '%';
    }
    setPos(range.value || 50);
    range.addEventListener('input', function () { setPos(range.value); });
    range.addEventListener('change', function () { setPos(range.value); });
  }

   * 7. VIDEO MODAL (local mp4 / YouTube / Vimeo / external)
   * ========================================= */
  function initVideoModal() {
    var modal = document.getElementById('videoModal');
    var player = document.getElementById('videoModalPlayer');
    var titleEl = document.getElementById('videoModalTitle');
    var closeBtn = document.getElementById('videoModalClose');
    var backdrop = document.getElementById('videoModalBackdrop');
    var externalLink = document.getElementById('videoModalExternal');
    var triggers = qsa('[data-video-src]');

    if (!modal || !player || !closeBtn) return;

    var lastTrigger = null;

    function normalizeLocalSrc(src) {
      var value = (src || '').trim();
      if (!value) return '';
      // Keep already-encoded/absolute URLs intact.
      if (/^(https?:|data:|blob:|file:)/i.test(value)) return value;
      // Encode spaces and unsafe chars for local relative paths.
      try {
        return encodeURI(value).replace(/#/g, '%23');
      } catch (e) {
        return value;
      }
    }

    function getEmbedUrl(src, type) {
      if (!src) return '';
      var url = src.trim();

      // YouTube: accept embed or watch URLs
      if (type === 'youtube') {
        try {
          var yt = new URL(url, window.location.href);
          var videoId = '';
          if (yt.hostname.indexOf('youtu.be') !== -1) {
            videoId = yt.pathname.replace('/', '');
          } else if (yt.pathname.indexOf('/embed/') !== -1) {
            return url;
          } else {
            videoId = yt.searchParams.get('v') || '';
          }
          if (videoId) {
            return 'https://www.youtube.com/embed/' + videoId + '?autoplay=1&rel=0&modestbranding=1&playsinline=1&color=white';
          }
        } catch (e) { /* fallback to raw url */ }
        return url;
      }

      // Vimeo: accept normal or player URL
      if (type === 'vimeo') {
        try {
          var vm = new URL(url, window.location.href);
          if (vm.hostname.indexOf('player.vimeo.com') !== -1) {
            return url;
          }
          var idMatch = vm.pathname.match(/\/(\d+)/);
          if (idMatch && idMatch[1]) {
            return 'https://player.vimeo.com/video/' + idMatch[1] + '?autoplay=1&title=0&byline=0&portrait=0';
          }
        } catch (e2) { /* fallback */ }
        return url;
      }

      return url;
    }

    function buildExternalHref(src, type) {
      if (!src) return '#';
      var url = src.trim();
      try {
        if (type === 'youtube') {
          var yt = new URL(url, window.location.href);
          if (yt.hostname.indexOf('youtu.be') !== -1) return url;
          if (yt.pathname.indexOf('/embed/') !== -1) {
            var id = yt.pathname.split('/embed/')[1];
            if (id) return 'https://www.youtube.com/watch?v=' + id.split('?')[0];
          }
          return url;
        }
        if (type === 'vimeo') {
          var vm = new URL(url, window.location.href);
          if (vm.hostname.indexOf('player.vimeo.com') !== -1) {
            var vid = vm.pathname.match(/\/video\/(\d+)/);
            if (vid && vid[1]) return 'https://vimeo.com/' + vid[1];
          }
          return url;
        }
      } catch (e) { /* ignore */ }
      return url;
    }

    function showPlayerMessage(message) {
      player.innerHTML = '';
      var box = document.createElement('div');
      box.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;padding:24px;text-align:center;color:#A6A6B2;font-family:"IBM Plex Sans Arabic",sans-serif;background:#0f0f11;';
      var title = document.createElement('p');
      title.style.cssText = 'margin:0;color:#F2F2F5;font-size:14px;';
      title.textContent = (APP && APP.lang==='ar') ? 'تعذر تشغيل الفيديو' : 'Unable to play this video';
      var detail = document.createElement('p');
      detail.style.cssText = 'margin:0;font-size:12px;line-height:1.9;max-width:520px;';
      detail.textContent = message;
      box.appendChild(title);
      box.appendChild(detail);
      player.appendChild(box);
    }

    function openModal(config) {
      var type = config.type || 'local';
      var src = config.src || '';
      var title = config.title || ((APP && APP.lang==='ar') ? 'مشغل الفيديو' : 'Video player');
      var poster = config.poster || '';

      lastTrigger = config.trigger || document.activeElement;
      player.innerHTML = '';

      if (type === 'local') {
        var safeSrc = normalizeLocalSrc(src);
        var video = document.createElement('video');
        video.className = 'modal-video';
        video.controls = true;
        video.preload = 'metadata';
        video.playsInline = true;
        video.setAttribute('controls', '');
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
        video.setAttribute('preload', 'metadata');
        if (poster) video.setAttribute('poster', poster);

        var source = document.createElement('source');
        source.src = safeSrc;
        source.type = 'video/mp4';
        video.appendChild(source);

        // Fallback: also set src directly for broader compatibility.
        video.src = safeSrc;

        video.addEventListener('error', function () {
          var mediaErr = video.error;
          var code = mediaErr ? mediaErr.code : 0;
          var hint = (APP && APP.lang==='ar') ? 'تأكد أن ملف الفيديو موجود في المسار الصحيح داخل المشروع.' : 'Check that the video file exists at the correct project path.';
          if (code === 1) hint = (APP && APP.lang==='ar') ? 'تم إلغاء تحميل الفيديو.' : 'Video loading was aborted.';
          else if (code === 2) hint = (APP && APP.lang==='ar') ? 'حدث خطأ في الشبكة أثناء تحميل الفيديو.' : 'A network error occurred while loading the video.';
          else if (code === 3) hint = (APP && APP.lang==='ar') ? 'تعذر فك ترميز الفيديو. جرّب تصديره بصيغة MP4 (H.264/AAC).' : 'The video could not be decoded. Try exporting as MP4 (H.264/AAC).';
          else if (code === 4) hint = (APP && APP.lang==='ar') ? 'هذا المتصفح لا يدعم هذا المصدر أو المسار. جرّب فتح الصفحة عبر Live Server وليس file://.' : 'This browser cannot play this source/path. Try opening the site via Live Server instead of file://.';
          showPlayerMessage(hint + ' (' + (src || ((APP && APP.lang==='ar') ? 'بدون مسار' : 'no path')) + ')');
        }, { once: true });

        player.appendChild(video);

        // Attempt to play (may be blocked; controls remain available)
        var playPromise = video.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.catch(function () { /* autoplay blocked; user can press play manually */ });
        }
      } else {
        var iframe = document.createElement('iframe');
        iframe.className = 'modal-iframe';
        iframe.setAttribute('src', getEmbedUrl(src, type));
        iframe.setAttribute('title', title);
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        player.appendChild(iframe);
      }

      titleEl.textContent = title;

      // External link
      if (externalLink) {
        var href = (type === 'local') ? normalizeLocalSrc(src) : buildExternalHref(src, type);
        externalLink.href = href || '#';
        externalLink.style.display = href ? '' : 'none';
      }

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      try { playUiSound('open'); } catch (e) {}

      window.requestAnimationFrame(function () {
        safeFocus(closeBtn);
      });
    }

    function closeModal() {
      if (!modal.classList.contains('is-open')) return;
      try { playUiSound('close'); } catch (e) {}

      var video = player.querySelector('video');
      if (video) {
        try { video.pause(); } catch (e) { /* noop */ }
        video.removeAttribute('src');
        try { video.load(); } catch (e2) { /* noop */ }
      }
      var iframe = player.querySelector('iframe');
      if (iframe) {
        iframe.setAttribute('src', 'about:blank');
      }
      player.innerHTML = '';

      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');

      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        safeFocus(lastTrigger);
      }
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        var src = trigger.getAttribute('data-video-src');
        if (!src) return;
        e.preventDefault();
        openModal({
          type: trigger.getAttribute('data-video-type') || 'local',
          src: src,
          title: trigger.getAttribute('data-video-title') || ((APP && APP.lang==='ar') ? 'مشغل الفيديو' : 'Video player'),
          poster: trigger.getAttribute('data-video-poster') || '',
          trigger: trigger
        });
      });
    });

    closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

    // ESC to close (required)
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        e.preventDefault();
        closeModal();
      }
    });

    // Trap focus inside modal
    modal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !modal.classList.contains('is-open')) return;
      var focusable = qsa('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modal)
        .filter(function (el) { return !el.disabled && el.offsetParent !== null; });
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); safeFocus(last);
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); safeFocus(first);
      }
    });
  }

  /* =========================================
   * 8. CONTACT FORM (validation + submit + honeypot)
   * ========================================= */
  function initContactForm() {
    var form = document.getElementById('contactForm');
    if (!form) return;

    var nameInput = document.getElementById('name');
    var emailInput = document.getElementById('email');
    var messageInput = document.getElementById('message');
    var typeInput = document.getElementById('projectType');
    var budgetInput = document.getElementById('budget');
    var honeypot = document.getElementById('website');
    var feedback = document.getElementById('formFeedback');

    function showError(input, message) {
      if (!input) return;
      var id = input.getAttribute('aria-describedby');
      var errorEl = id ? document.getElementById(id) : null;
      if (errorEl) errorEl.textContent = message || '';
      if (message) {
        input.classList.add('has-error');
        input.setAttribute('aria-invalid', 'true');
      } else {
        input.classList.remove('has-error');
        input.removeAttribute('aria-invalid');
      }
    }

    function clearFeedback() {
      if (!feedback) return;
      feedback.textContent = '';
      feedback.className = 'form-feedback';
    }

    function setFeedback(message, type) {
      if (!feedback) return;
      feedback.textContent = message;
      feedback.className = 'form-feedback ' + (type === 'success' ? 'is-success' : 'is-error');
    }

    function isValidEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    function validate() {
      var valid = true;
      var nameVal = nameInput ? nameInput.value.trim() : '';
      var emailVal = emailInput ? emailInput.value.trim() : '';
      var messageVal = messageInput ? messageInput.value.trim() : '';

      // Name
      if (!nameVal) {
        showError(nameInput, APP.lang==='ar' ? 'الاسم مطلوب.' : 'Name is required.');
        valid = false;
      } else if (nameVal.length < 2) {
        showError(nameInput, APP.lang==='ar' ? 'الاسم قصير جدًا.' : 'Name is too short.');
        valid = false;
      } else {
        showError(nameInput, '');
      }

      // Email
      if (!emailVal) {
        showError(emailInput, APP.lang==='ar' ? 'البريد الإلكتروني مطلوب.' : 'Email is required.');
        valid = false;
      } else if (!isValidEmail(emailVal)) {
        showError(emailInput, APP.lang==='ar' ? 'أدخل بريدًا إلكترونيًا صحيحًا.' : 'Please enter a valid email.');
        valid = false;
      } else {
        showError(emailInput, '');
      }

      // Message
      if (!messageVal) {
        showError(messageInput, APP.lang==='ar' ? 'اكتب نبذة عن المشروع.' : 'Please write a short project note.');
        valid = false;
      } else if (messageVal.length < 15) {
        showError(messageInput, APP.lang==='ar' ? 'أضف تفاصيل أكثر قليلًا (15 حرفًا على الأقل).' : 'Please add a bit more detail (at least 15 characters).');
        valid = false;
      } else {
        showError(messageInput, '');
      }

      return valid;
    }

    // Live clear errors on input
    [nameInput, emailInput, messageInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', function () {
        showError(input, '');
        clearFeedback();
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearFeedback();

      // Honeypot check: if filled, silently pretend success
      if (honeypot && honeypot.value.trim() !== '') {
        form.reset();
        setFeedback(APP.lang==='ar' ? 'تم إرسال رسالتك. شكرًا لتواصلك.' : 'Your message was sent. Thank you.', 'success');
        return;
      }

      if (!validate()) {
        setFeedback(APP.lang==='ar' ? 'يرجى تصحيح الحقول المطلوبة ثم المحاولة مرة أخرى.' : 'Please fix the highlighted fields and try again.', 'error');
        // Focus first invalid field
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) safeFocus(firstInvalid);
        return;
      }

      setFeedback(APP.lang==='ar' ? 'جارٍ إرسال الرسالة...' : 'Sending message...', 'success');

      // Submit directly to FormSubmit (no mail app)
      form.submit();
    });
  }

  /* =========================================
   * 8b. FOOTER QUICK EMAIL (instant send)
   * ========================================= */
  function initQuickEmailForm() {
    var form = document.getElementById('quickEmailForm');
    if (!form) return;

    var emailInput = document.getElementById('quickEmail');
    var feedback = document.getElementById('quickEmailFeedback');
    var btn = document.getElementById('quickEmailBtn');
    var btnText = btn ? btn.querySelector('.footer-email-btn__text') : null;
    var ownerEmail = 'hazemamr516@gmail.com';

    function setFeedback(message, type) {
      if (!feedback) return;
      feedback.textContent = message;
      feedback.className = 'footer-email-feedback ' + (type === 'success' ? 'is-success' : (type === 'error' ? 'is-error' : ''));
    }

    function isValidEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    if (emailInput) {
      emailInput.addEventListener('input', function () {
        emailInput.classList.remove('has-error');
        setFeedback('', '');
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = emailInput ? emailInput.value.trim() : '';

      if (!value) {
        if (emailInput) { emailInput.classList.add('has-error'); safeFocus(emailInput); }
        setFeedback(t('email_required'), 'error');
        return;
      }
      if (!isValidEmail(value)) {
        if (emailInput) { emailInput.classList.add('has-error'); safeFocus(emailInput); }
        setFeedback(t('email_invalid'), 'error');
        return;
      }

      if (btn) btn.disabled = true;
          if (btnText) btnText.textContent = t('form_sending');
      setFeedback('', '');

      var endpoint = 'https://formsubmit.co/ajax/' + ownerEmail;
      var payload = {
        email: value,
        _replyto: value,
        _subject: 'حد بعث لك إيميل',
        message: 'هذا من ايميل: ' + value,
        _template: 'table',
        _captcha: 'false'
      };

      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })
      .then(function (res) {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then(function () {
        setFeedback(t('form_sent'), 'success');
        form.reset();
      })
      .catch(function () {
        setFeedback(t('form_error'), 'error');
      })
      .finally(function () {
        if (btn) btn.disabled = false;
        if (btnText) btnText.textContent = t('send');
      });
    });
  }

  /* =========================================
   * 8c. AMBIENT BACKGROUND + TILT (cinematic)
   * ========================================= */
  function initAmbientBackground() {
    var canvas = document.getElementById('ambientCanvas');
    var glow = document.getElementById('ambientGlow');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var particles = [];
    var w = 0, h = 0, dpr = 1;
    var mouse = { x: 0.5, y: 0.4, tx: 0.5, ty: 0.4 };
    var raf = null;
    var running = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makeParticles() {
      var count = Math.round(clamp((w * h) / 18000, 28, 70));
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.8 + 0.3,
          a: Math.random() * 0.45 + 0.08,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.12,
          depth: Math.random() * 0.8 + 0.2,
          warm: Math.random() > 0.72
        });
      }
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (APP.motion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10;
          if (p.y > h + 10) p.y = -10;
        }
        var px = p.x + (mouse.x - 0.5) * 18 * p.depth;
        var py = p.y + (mouse.y - 0.5) * 14 * p.depth;
        ctx.beginPath();
        ctx.fillStyle = p.warm ? 'rgba(255,160,110,' + p.a + ')' : 'rgba(130, 220, 215,' + p.a + ')';
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // subtle connection lines
      for (var a = 0; a < particles.length; a++) {
        for (var b = a + 1; b < particles.length; b++) {
          var pa = particles[a], pb = particles[b];
          var dx = pa.x - pb.x, dy = pa.y - pb.y;
          var dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 110) {
            var alpha = (1 - dist / 110) * 0.06;
            ctx.strokeStyle = 'rgba(140, 210, 210,' + alpha + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.stroke();
          }
        }
      }

      if (glow) {
        var gx = (mouse.x * 100);
        var gy = (mouse.y * 100);
        glow.style.transform = 'translate(calc(-50% + ' + ((gx - 50) * 0.8) + 'px), calc(-50% + ' + ((gy - 50) * 0.8) + 'px))';
      }

      if (APP.motion) raf = window.requestAnimationFrame(draw);
    }

    function start() {
      if (running) return;
      running = true;
      resize();
      makeParticles();
      draw();
      if (!APP.motion) {
        // draw a single frame
        running = true;
        draw();
        running = false;
      } else {
        if (!raf) raf = window.requestAnimationFrame(draw);
      }
    }

    function stop() {
      running = false;
      if (raf) { window.cancelAnimationFrame(raf); raf = null; }
    }

    window.addEventListener('resize', function () {
      resize(); makeParticles();
      if (!APP.motion) { running = true; draw(); running = false; }
    });
    window.addEventListener('mousemove', function (e) {
      mouse.tx = clamp(e.clientX / Math.max(window.innerWidth, 1), 0, 1);
      mouse.ty = clamp(e.clientY / Math.max(window.innerHeight, 1), 0, 1);
      if (!APP.motion) { mouse.x = mouse.tx; mouse.y = mouse.ty; running = true; draw(); running = false; }
    }, { passive: true });

    // React to motion changes
    document.addEventListener('site:motionchange', function () {
      if (APP.motion) { start(); }
      else { stop(); resize(); makeParticles(); running = true; draw(); running = false; }
    });

    if (APP.motion && !prefersReducedMotion.matches) start();
    else { resize(); makeParticles(); running = true; draw(); running = false; }
  }

  function initHeroTilt() {
    var frame = qs('.hero-frame');
    var title = qs('.hero__title');
    var hero = qs('.hero');
    if (!hero) return;
    function onMove(e) {
      if (!APP.motion) return;
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / Math.max(r.width, 1);
      var y = (e.clientY - r.top) / Math.max(r.height, 1);
      var rx = (0.5 - y) * 4;
      var ry = (x - 0.5) * 6;
      if (frame) frame.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-2px)';
      if (title) title.style.transform = 'translate3d(' + ((x - 0.5) * 8).toFixed(1) + 'px,' + ((y - 0.5) * 4).toFixed(1) + 'px,0)';
      hero.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      hero.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    }
    function reset() {
      if (frame) frame.style.transform = '';
      if (title) title.style.transform = '';
    }
    hero.addEventListener('mousemove', onMove);
    hero.addEventListener('mouseleave', reset);
    document.addEventListener('site:motionchange', function(){ if (!APP.motion) reset(); });
  }

  function initCardSpotlight() {
    var cards = qsa('.service-card, .work-card, .contact__form-wrap, .hero-overlap-card');
    cards.forEach(function(card){
      card.addEventListener('mousemove', function(e){
        var r = card.getBoundingClientRect();
        var x = ((e.clientX - r.left) / Math.max(r.width,1)) * 100;
        var y = ((e.clientY - r.top) / Math.max(r.height,1)) * 100;
        card.style.setProperty('--mx', x + '%');
        card.style.setProperty('--my', y + '%');
      });
    });
  }

  function initFinale() {
    var btn = document.getElementById('replayIntro');
    if (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var hero = document.getElementById('home') || document.getElementById('hero');
        if (hero && hero.scrollIntoView) {
          hero.scrollIntoView({ behavior: (APP.motion ? 'smooth' : 'auto'), block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: (APP.motion ? 'smooth' : 'auto') });
        }
      });
    }
  }

  /* =========================================
   * 9. SCROLL REVEAL (progressive enhancement)
   * ========================================= */
  function initReveal() {
    // Add reveal class via JS so content remains visible if JS fails.
    var selectors = [
      '.service-card',
      '.work-card',
      '.about-frame',
      '.about__content > .eyebrow',
      '.about__content > .section-title',
      '.about__lead',
      '.about__text',
      '.about__signature',
      '.process',
      '.contact__intro',
      '.contact__form-wrap',
      '.section-heading'
    ];

    var elements = [];
    selectors.forEach(function (sel) {
      qsa(sel).forEach(function (el) {
        if (elements.indexOf(el) === -1) elements.push(el);
      });
    });

    if (!elements.length) return;

    // If reduced motion, keep everything visible
    if (prefersReducedMotion.matches) {
      elements.forEach(function (el) { el.classList.remove('reveal'); el.classList.add('is-visible'); });
      return;
    }

    // Stagger within common parents for a nicer editorial feel
    var groups = {};
    elements.forEach(function (el) {
      el.classList.add('reveal');
      var parentKey = el.parentElement ? (el.parentElement.className || 'root') : 'root';
      if (!groups[parentKey]) groups[parentKey] = [];
      groups[parentKey].push(el);
    });
    Object.keys(groups).forEach(function (key) {
      groups[key].forEach(function (el, i) {
        var delay = Math.min(i * 70, 350);
        el.style.setProperty('--reveal-delay', delay + 'ms');
      });
    });

    if (!('IntersectionObserver' in window)) {
      elements.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    elements.forEach(function (el) { observer.observe(el); });
  }

  /* =========================================
   * 10. FOOTER / BACK TO TOP / MISC
   * ========================================= */
  function initFooter() {
    var year = document.getElementById('footerYear');
    if (year) year.textContent = String(new Date().getFullYear());

    var backToTop = document.getElementById('backToTop');
    if (backToTop) {
      backToTop.addEventListener('click', function () {
        var behavior = prefersReducedMotion.matches ? 'auto' : 'smooth';
        window.scrollTo({ top: 0, behavior: behavior });
      });
    }

    // Footer timecode: a subtle live touch (optional, lightweight)
    var footerTimecode = document.getElementById('footerTimecode');
    if (footerTimecode) {
      // Keep the static chapter reference but make it feel alive on hover/focus is unnecessary.
      // We'll leave it as a calm static reference; no continuous animation needed.
      footerTimecode.textContent = '00:04:02:22';
    }
  }

  function initSmoothAnchors() {
    // Native CSS handles smooth scroll; this ensures header offset for in-page anchors.
    var anchorLinks = qsa('a[href^="#"]');
    anchorLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        var href = link.getAttribute('href');
        if (!href || href === '#') return;
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        var header = document.getElementById('siteHeader');
        var headerH = header ? header.offsetHeight : 84;
        var top = target.getBoundingClientRect().top + window.pageYOffset - headerH - 12;
        var behavior = prefersReducedMotion.matches ? 'auto' : 'smooth';
        window.scrollTo({ top: Math.max(top, 0), behavior: behavior });
        // Update hash without jump
        history.pushState(null, '', href);
      });
    });
  }

  function initHeroImageFallback() {
    // Subtle: if local showreel image is missing, the hero already uses Unsplash.
    // This ensures the hero frame doesn't look broken if user swaps images later.
    var heroImg = document.getElementById('heroFrameImage');
    if (heroImg) {
      heroImg.addEventListener('error', function () {
        heroImg.style.display = 'none';
        var media = heroImg.closest('.hero-frame__media');
        if (media) {
          media.style.background = 'linear-gradient(135deg, #152433 0%, #183446 100%)';
        }
      });
    }
  }

  /* =========================================
   * 11. INIT (safe bootstrap)
   * ========================================= */
  function init() {
    // Each module is isolated so a failure doesn't break the rest (and never blocks the loader).
    var modules = [
      initPreferences,
      initReadingProgress,
      initHeader,
      initCursor,
      initChapters,
      initWorksFilter,
      initVideoModal,
      initContactForm,
      initQuickEmailForm,
      initAmbientBackground,
      initHeroTilt,
      initCardSpotlight,
      initFinale,
      initReveal,
      initFooter,
      initSmoothAnchors,
      initHeroImageFallback
    ];

    modules.forEach(function (fn) {
      try {
        fn();
      } catch (err) {
        // Keep site usable; log for debugging.
        console.error('[Hazem Portfolio] Module error:', fn.name || 'anonymous', err);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

})();
