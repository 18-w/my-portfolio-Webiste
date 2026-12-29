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
    audioCtx: null,
    noiseBuffer: null,
    lastHoverSound: 0,
    introSoundPending: false,
    introSoundPlayed: false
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
      loader_label: 'Loading...',
      cursor_view: 'VIEW',
      menu_open: 'Open menu',
      menu_close: 'Close menu',
      nav_aria: 'Primary navigation',
      nav_work: 'Work',
      nav_services: 'What I do',
      nav_about: 'About',
      nav_contact: 'Contact',
      nav_cta: 'Start a project',
      hero_aria: 'Introduction',
      hero_eyebrow: 'Film production graduate - Amman, Jordan',
      hero_chapter_label: 'Introduction',
      hero_title_1: 'Turning moments',
      hero_title_2: 'into feeling.',
      hero_lead_1: "I'm Hazem Amro, a film production graduate based in Amman. I have modest hands-on experience in filmmaking and editing,",
      hero_lead_2: 'and I keep building on it with every project.',
      hero_watch: 'Watch Showreel',
      hero_view_projects: 'View Projects',
      works_shown: 'projects shown',
      more_instagram: 'More on Instagram',
      stat_projects: 'Projects',
      stat_years: 'Services',
      stat_story: 'Languages',
      hero_play_reel: 'Play Showreel',
      now_playing: 'NOW PLAYING',
      scroll: 'SCROLL',
      scroll_to_works: 'Scroll to work section',
      scroll_down: 'Scroll down',
      chapter_timeline: 'Chapter timeline',
      chapter_intro: 'Intro',
      chapter_work: 'Work',
      chapter_services: 'Services',
      chapter_about: 'About',
      chapter_contact: 'Contact',
      chapter_1_title: 'The Showreel',
      chapter_1_desc: 'A quick look at the mood, rhythm, and stories I like to tell.',
      chapter_2_title: 'Selected Work',
      chapter_2_desc: 'Real reels and color grading work from Instagram.',
      chapter_3_title: 'What I Do',
      chapter_3_desc: 'Editing, color, and simple shoots — done with care.',
      chapter_4_title: 'About Hazem',
      chapter_4_desc: 'A film production graduate with hands-on experience and an eye for feeling.',
      chapter_5_title: "Let's Talk",
      chapter_5_desc: 'Have an idea or a project? Send a message anytime.',
      works_eyebrow: 'Selected Work',
      works_title_1: 'Shots that',
      works_title_2: 'hold their breath.',
      works_lead: 'Reels, color grading work, and behind-the-scenes moments from Instagram.',
      work_filters: 'Work filters',
      filter_all: 'All',
      filter_grading: 'Color Grading',
      filter_reels: 'Reels',
      filter_bts: 'BTS',
      play: 'Play',
      tag_grading: 'Color Grading',
      tag_reel: 'Reel',
      tag_bts: 'BTS',
      open_instagram: 'Instagram',
      work_1_title: 'Before / After Color Grading',
      work_1_sub: 'Color grading reel — before / after look',
      work_1_aria: 'Play Before and After Color Grading',
      work_2_title: 'DaVinci Resolve Grade',
      work_2_sub: 'Color pass in DaVinci Resolve — mood & contrast',
      work_2_aria: 'Play DaVinci Resolve grade reel',
      work_3_title: 'Daily Reminders Reel',
      work_3_sub: 'Short-form edit — pacing & captions',
      work_3_aria: 'Play Daily Reminders reel',
      work_4_title: 'Behind The Scenes',
      work_4_sub: 'Frames from the set — building the shot',
      work_4_aria: 'Open Behind The Scenes post',
      work_5_title: 'Film Journey Frame',
      work_5_sub: 'A moment from the filmmaking journey',
      work_5_aria: 'Open film journey post',
      work_6_title: 'More on Instagram',
      work_6_sub: 'Follow the journey — reels, grades & film experiments',
      work_6_aria: 'Play more work',
      services_eyebrow: 'What I Do',
      services_title_1: 'A craft built',
      services_title_2: 'one frame at a time.',
      services_lead: 'From a simple shoot to the final color pass — clear, honest work.',
      svc_1_title: 'Directing & Shooting',
      svc_1_desc: 'Turning a simple idea into a clear shot list and a clean setup.',
      svc_1_li1: 'Shot lists & planning',
      svc_1_li2: 'Basic lighting setups',
      svc_1_li3: 'On-set direction',
      svc_2_title: 'Editing & Reels',
      svc_2_desc: 'Cutting reels and short pieces with a steady rhythm and clean transitions.',
      svc_2_li1: 'Short-form & reel edits',
      svc_2_li2: 'Pacing & transitions',
      svc_2_li3: 'Captions & delivery',
      svc_3_title: 'Color Grading',
      svc_3_desc: 'Color is where the mood settles — grading in DaVinci Resolve, from cool to warm.',
      svc_3_li1: 'Before / after correction',
      svc_3_li2: 'Mood & look development',
      svc_3_li3: 'Web & social delivery',
      svc_4_title: 'Sound & Finishing',
      svc_4_desc: 'Cleaning up sound, syncing music, and exporting the final cut.',
      svc_4_li1: 'Music sync',
      svc_4_li2: 'Simple sound cleanup',
      svc_4_li3: 'Final export',
      process_eyebrow: 'How I work',
      proc_1_t: 'Understand',
      proc_1_d: 'I start by understanding the idea and the feeling before touching the timeline.',
      proc_2_t: 'Shoot & cut',
      proc_2_d: 'I build the first cut, then adjust the rhythm until it feels right.',
      proc_3_t: 'Color & finish',
      proc_3_d: 'A simple grade, clean sound, and the final export.',
      grade_eyebrow: 'Color Grading',
      grade_hover: 'SIMULATED LOOKS',
      grade_title_1: 'The frame,',
      grade_title_2: 'before & after.',
      grade_lead: 'Drag to compare two simulated color looks using the same frame.',
      grade_before: 'DESATURATED',
      grade_after: 'COLOR LOOK',
      grade_range: 'Compare before and after color grading',
      grade_note: 'CSS color simulation, not original log footage.',
      about_eyebrow: 'About',
      about_title_1: 'A film graduate',
      about_title_2: 'with a feeling for frames.',
      about_lead: 'I am Hazem Amro, a film production graduate from Amman, Jordan. I have modest, hands-on experience in filmmaking and editing, and I keep building on it with every project.',
      about_p1: 'My work moves between shooting, editing, and color grading. I care about the small details: a pause before a cut, a tone that shifts a feeling, a frame that breathes.',
      about_p2: 'I am still growing, but I care about telling honest stories with what I have learned so far.',
      about_note_label: 'NOTE TO SELF',
      about_quote: 'Keep it honest, keep it simple — and let the frame speak.',
      fact_location_label: 'Location',
      fact_location_value: 'Amman, Jordan',
      fact_focus_label: 'Focus',
      fact_focus_value: 'Editing / Color Grading / Reels',
      fact_style_label: 'Background',
      fact_style_value: 'Film production graduate',
      fact_avail_label: 'Availability',
      fact_avail_value: 'Available for projects',
      contact_eyebrow: 'Contact',
      contact_title_1: "Let's make something",
      contact_title_2: 'worth watching.',
      contact_lead: "Have a project, an idea, or a collaboration in mind? Send a message and I'll get back to you soon.",
      contact_direct: 'Or reach out directly',
      social_links: 'Social links',
      youtube_channels_label: 'YouTube Channels',
      youtube_channel_1: 'YouTube Channel 1 — add link',
      youtube_channel_2: 'YouTube Channel 2 — add link',
      contact_avail: 'Available for projects & collaborations',
      form_name: 'Name',
      form_name_ph: 'Your name',
      form_email: 'Email',
      form_email_ph: 'name@example.com',
      form_type: 'Project type',
      form_type_0: 'Choose a type...',
      form_type_1: 'Directing / Scenario',
      form_type_2: 'Video editing',
      form_type_3: 'Color grading',
      form_type_4: 'Sound design',
      form_type_5: 'Full project',
      form_msg: 'About the project',
      form_msg_ph: 'Tell me about the idea, timeline, and what you need...',
      form_note: "By sending, I'll reply to your email directly.",
      form_submit: 'Send message',
      form_sending: 'Sending...',
      form_sent: 'Sent.',
      form_error: 'Something went wrong. Please try again.',
      email_required: 'Please enter your email first.',
      email_invalid: 'Please enter a valid email address.',
      finale_eyebrow: 'Final Scene',
      finale_title_1: 'Every frame',
      finale_title_2: 'leaves a feeling.',
      finale_text: "Thanks for watching. If you have a story in mind, let's bring it to the screen.",
      finale_cta: 'Start a project',
      finale_replay: 'Back to opening',
      footer_tagline: 'Film production graduate - Amman',
      footer_whatsapp: 'WhatsApp',
      footer_note: 'A small portfolio built with care — calm colors, honest work, and room to keep growing.',
      notify_title: 'Stay in touch',
      notify_text: "Leave your email and I'll get back to you. Once you press send, I'll receive a note in my inbox.",
      notify_email_label: 'Your email',
      send: 'Send',
      back_to_top: 'Back to top',
      top: 'TOP',
      theme_day: 'Switch to day mode',
      theme_night: 'Switch to night mode',
      motion_on: 'Enable motion',
      motion_off: 'Reduce motion',
      sound_on: 'Enable sound',
      sound_off: 'Mute sound',
      lang_label: 'AR',
      modal_dialog: 'Video player',
      modal_external: 'Open on Instagram',
      modal_close: 'Close',
      modal_hint: 'ESC to close',
      modal_prev: 'Previous project',
      modal_next: 'Next project',
      modal_frame_title: 'Video',
      modal_bts_label: 'BEHIND THE SCENES / LIGHTING SETUP',
      modal_bts_link: 'See BTS on Instagram',
      hold_bts: 'Hold to reveal BTS',
      hold_bts_hint: 'Hold to reveal BTS',
      bts_revealed: 'BTS / LIGHTING SETUP'
    },
    ar: {
      loader_label: 'جارٍ التحميل...',
      cursor_view: 'شاهد',
      menu_open: 'فتح القائمة',
      menu_close: 'إغلاق القائمة',
      nav_aria: 'التنقل الرئيسي',
      nav_work: 'الأعمال',
      nav_services: 'الخدمات',
      nav_about: 'من أنا',
      nav_contact: 'تواصل',
      nav_cta: 'ابدأ مشروعاً',
      hero_aria: 'مقدمة',
      hero_eyebrow: 'خريج صناعة أفلام — عمّان، الأردن',
      hero_chapter_label: 'مقدمة',
      hero_title_1: 'أحوّل اللحظة',
      hero_title_2: 'إلى إحساس.',
      hero_lead_1: 'أنا حازم عمرو، خريج صناعة أفلام من عمّان. عندي خبرة بسيطة وعملية بالتصوير والمونتاج،',
      hero_lead_2: 'وكل مشروع ببني عليه أكثر وأطوّر شغلي.',
      hero_watch: 'شاهد الشوريل',
      hero_view_projects: 'شاهد الأعمال',
      works_shown: 'مشاريع معروضة',
      more_instagram: 'المزيد على إنستغرام',
      stat_projects: 'مشاريع',
      stat_years: 'خدمات',
      stat_story: 'لغات',
      hero_play_reel: 'تشغيل الشوريل',
      now_playing: 'يُعرض الآن',
      scroll: 'مرّر',
      scroll_to_works: 'الانتقال إلى قسم الأعمال',
      scroll_down: 'مرّر للأسفل',
      chapter_timeline: 'شريط الفصول',
      chapter_intro: 'المقدمة',
      chapter_work: 'الأعمال',
      chapter_services: 'الخدمات',
      chapter_about: 'من أنا',
      chapter_contact: 'تواصل',
      chapter_1_title: 'الشوريل',
      chapter_1_desc: 'لمحة سريعة عن المزاج والإيقاع والقصص التي أحب سردها.',
      chapter_2_title: 'أعمال مختارة',
      chapter_2_desc: 'ريلز وأعمال تلوين حقيقية من إنستغرام.',
      chapter_3_title: 'ماذا أقدّم',
      chapter_3_desc: 'مونتاج وتلوين وتصوير بسيط، بعناية ووضوح.',
      chapter_4_title: 'عن حازم',
      chapter_4_desc: 'خريج صناعة أفلام، عندي خبرة بسيطة وعين تحب اللقطة.',
      chapter_5_title: 'خلّينا نحكي',
      chapter_5_desc: 'عندك فكرة أو مشروع؟ أرسل رسالة بأي وقت.',
      works_eyebrow: 'أعمال مختارة',
      works_title_1: 'لقاط',
      works_title_2: 'تترك أثراً.',
      works_lead: 'ريلز وأعمال تلوين ولقطات من خلف الكواليس من إنستغرام.',
      work_filters: 'تصفية الأعمال',
      filter_all: 'الكل',
      filter_grading: 'تلوين الألوان',
      filter_reels: 'ريلز',
      filter_bts: 'خلف الكواليس',
      play: 'تشغيل',
      tag_grading: 'تلوين الألوان',
      tag_reel: 'ريل',
      tag_bts: 'خلف الكواليس',
      open_instagram: 'إنستغرام',
      work_1_title: 'تلوين قبل / بعد',
      work_1_sub: 'ريل تلوين ألوان — قبل وبعد',
      work_1_aria: 'تشغيل ريل تلوين قبل وبعد',
      work_2_title: 'تلوين على DaVinci Resolve',
      work_2_sub: 'لمسة تلوين — مزاج وتباين ونبرة',
      work_2_aria: 'تشغيل ريل تلوين DaVinci Resolve',
      work_3_title: 'ريل تذكيرات يومية',
      work_3_sub: 'مونتاج قصير — إيقاع ونصوص',
      work_3_aria: 'تشغيل ريل التذكيرات اليومية',
      work_4_title: 'خلف الكواليس',
      work_4_sub: 'لقطات من الموقع أثناء بناء المشهد',
      work_4_aria: 'فتح منشور خلف الكواليس',
      work_5_title: 'لقطة من رحلة الفيلم',
      work_5_sub: 'لحظة من رحلة صناعة الأفلام',
      work_5_aria: 'فتح منشور من رحلة الفيلم',
      work_6_title: 'المزيد على إنستغرام',
      work_6_sub: 'تابع الرحلة — ريلز وتلوين وتجارب',
      work_6_aria: 'تشغيل المزيد من الأعمال',
      services_eyebrow: 'ماذا أقدّم',
      services_title_1: 'شغل مبني',
      services_title_2: 'لقطة بلقطة.',
      services_lead: 'من تصوير بسيط حتى لمسة التلوين الأخيرة — شغل واضح وصادق.',
      svc_1_title: 'الإخراج والتصوير',
      svc_1_desc: 'تحويل فكرة بسيطة إلى قائمة لقطات واضحة وتجهيز نظيف.',
      svc_1_li1: 'قائمة لقطات وتخطيط',
      svc_1_li2: 'تجهيزات إضاءة بسيطة',
      svc_1_li3: 'توجيه في الموقع',
      svc_2_title: 'المونتاج والريلز',
      svc_2_desc: 'مونتاج ريلز ومقاطع قصيرة بإيقاع مريح وانتقالات نظيفة.',
      svc_2_li1: 'مونتاج ريلز ومقاطع قصيرة',
      svc_2_li2: 'إيقاع وانتقالات',
      svc_2_li3: 'نصوص وتسليم',
      svc_3_title: 'تلوين الألوان',
      svc_3_desc: 'اللون هو ما يثبّت المزاج — تلوين على DaVinci Resolve من البارد إلى الدافئ.',
      svc_3_li1: 'تصحيح قبل / بعد',
      svc_3_li2: 'بناء المزاج والمظهر',
      svc_3_li3: 'تسليم للويب والسوشيال',
      svc_4_title: 'الصوت واللمسة الأخيرة',
      svc_4_desc: 'تنظيف الصوت، مزامنة الموسيقى، وتصدير النسخة النهائية.',
      svc_4_li1: 'مزامنة الموسيقى',
      svc_4_li2: 'تنظيف بسيط للصوت',
      svc_4_li3: 'التصدير النهائي',
      process_eyebrow: 'آلية العمل',
      proc_1_t: 'أفهم الفكرة',
      proc_1_d: 'أبدأ بفهم الفكرة والإحساس المطلوب قبل أي قطع أو تلوين.',
      proc_2_t: 'أصوّر وأقصّ',
      proc_2_d: 'أبني المونتاج الأول، ثم أضبط الإيقاع لحد ما يصير مريح.',
      proc_3_t: 'ألوّن وأنهّي',
      proc_3_d: 'تلوين بسيط، صوت نظيف، والتسليم النهائي.',
      grade_eyebrow: 'تلوين الألوان',
      grade_hover: 'محاكاة لونية',
      grade_title_1: 'اللقطة،',
      grade_title_2: 'قبل وبعد.',
      grade_lead: 'اسحب لمقارنة مظهرين لونيين محاكيين للإطار نفسه.',
      grade_before: 'ألوان مخففة',
      grade_after: 'مظهر لوني',
      grade_range: 'المقارنة بين قبل وبعد تلوين الألوان',
      grade_note: 'محاكاة لونية عبر CSS، وليست لقطة LOG أصلية.',
      about_eyebrow: 'من أنا',
      about_title_1: 'خريج صناعة أفلام،',
      about_title_2: 'وعين تحب اللقطة.',
      about_lead: 'أنا حازم عمرو، خريج صناعة أفلام من عمّان، الأردن. عندي خبرة بسيطة وعملية في التصوير والمونتاج، وكل مشروع ببني عليه أكثر.',
      about_p1: 'أشتغل بين التصوير والمونتاج وتلوين الألوان. أهتم بالتفاصيل الصغيرة: وقفة قبل القطع، نبرة تغيّر إحساساً، لقطة تتنفس.',
      about_p2: 'لسه أطوّر نفسي، بس أهتم إني أحكي قصص صادقة بما تعلّمته لحد هلا.',
      about_note_label: 'ملاحظة لنفسي',
      about_quote: 'خلّيها صادقة وبسيطة، وخلّي اللقطة تحكي.',
      fact_location_label: 'المكان',
      fact_location_value: 'عمّان، الأردن',
      fact_focus_label: 'الاهتمام',
      fact_focus_value: 'مونتاج / تلوين الألوان / ريلز',
      fact_style_label: 'الخلفية',
      fact_style_value: 'خريج صناعة أفلام',
      fact_avail_label: 'التوفر',
      fact_avail_value: 'متاح للمشاريع',
      contact_eyebrow: 'تواصل',
      contact_title_1: 'خلّينا نصنع شيئاً',
      contact_title_2: 'يستحق المشاهدة.',
      contact_lead: 'عندك مشروع، فكرة، أو تعاون في بالك؟ أرسل رسالة وسأعود إليك قريباً.',
      contact_direct: 'أو تواصل مباشرة',
      social_links: 'روابط التواصل',
      youtube_channels_label: 'قنوات يوتيوب',
      youtube_channel_1: 'قناة يوتيوب 1 — أضف الرابط',
      youtube_channel_2: 'قناة يوتيوب 2 — أضف الرابط',
      contact_avail: 'متاح للمشاريع والتعاون',
      form_name: 'الاسم',
      form_name_ph: 'اسمك',
      form_email: 'البريد الإلكتروني',
      form_email_ph: 'name@example.com',
      form_type: 'نوع المشروع',
      form_type_0: 'اختر نوع المشروع...',
      form_type_1: 'إخراج / سيناريو',
      form_type_2: 'مونتاج فيديو',
      form_type_3: 'تلوين (Color Grading)',
      form_type_4: 'تصميم صوت',
      form_type_5: 'مشروع كامل',
      form_msg: 'عن المشروع',
      form_msg_ph: 'احكِ لي عن الفكرة، المدّة، والنتيجة التي تريدها...',
      form_note: 'بالإرسال، سيتم الرد على بريدك مباشرة.',
      form_submit: 'أرسل الرسالة',
      form_sending: 'جارٍ الإرسال...',
      form_sent: 'تم الإرسال.',
      form_error: 'حصل خطأ أثناء الإرسال. جرّب مرة ثانية.',
      email_required: 'اكتب بريدك الإلكتروني أولاً.',
      email_invalid: 'تأكد من كتابة بريد إلكتروني صحيح.',
      finale_eyebrow: 'المشهد الأخير',
      finale_title_1: 'كل لقطة',
      finale_title_2: 'تترك إحساساً.',
      finale_text: 'شكراً للمشاهدة. إذا عندك قصة في بالك، خلّينا نطلعها للشاشة.',
      finale_cta: 'ابدأ مشروعاً',
      finale_replay: 'العودة للبداية',
      footer_tagline: 'خريج صناعة أفلام — عمّان',
      footer_whatsapp: 'واتساب',
      footer_note: 'بورتفوليو صغير بُني بعناية — ألوان هادئة، شغل صادق، ومساحة للنمو.',
      notify_title: 'خلّيك على تواصل',
      notify_text: 'اترك بريدك هنا، وبمجرد ما تضغط إرسال رح توصلني رسالة على بريدي الشخصي.',
      notify_email_label: 'بريدك الإلكتروني',
      send: 'إرسال',
      back_to_top: 'أعلى',
      top: 'أعلى',
      theme_day: 'تفعيل الوضع النهاري',
      theme_night: 'تفعيل الوضع الليلي',
      motion_on: 'تفعيل الحركة',
      motion_off: 'تقليل الحركة',
      sound_on: 'تفعيل الصوت',
      sound_off: 'كتم الصوت',
      lang_label: 'EN',
      modal_dialog: 'مشغّل الفيديو',
      modal_external: 'افتح على إنستغرام',
      modal_close: 'إغلاق',
      modal_hint: 'اضغط ESC للإغلاق',
      modal_prev: 'المشروع السابق',
      modal_next: 'المشروع التالي',
      modal_frame_title: 'فيديو',
      modal_bts_label: 'ما وراء الكواليس / مخطط الإضاءة',
      modal_bts_link: 'شاهد الكواليس على إنستغرام',
      hold_bts: 'اضغط مطولاً لرؤية الكواليس',
      hold_bts_hint: 'اضغط مطولاً لرؤية الكواليس',
      bts_revealed: 'الكواليس / تجهيز الإضاءة'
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
      document.title = 'حازم عمرو | خريج صناعة أفلام';
      var meta = qs('meta[name="description"]');
      if (meta) meta.setAttribute('content', 'حازم عمرو — صانع أفلام ومونتير من عمّان. إخراج، مونتاج، تلوين، وتصميم صوت برؤية سينمائية هادئة.');
    } else {
      document.title = 'Hazem Amro | Film Production Graduate';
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
    if (meta) meta.setAttribute('content', APP.theme === 'light' ? '#EDEDEA' : '#101012');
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
    try { APP.audioCtx = new Ctx(); } catch (e) { return null; }
    return APP.audioCtx;
  }

  function getNoiseBuffer(ctx) {
    if (APP.noiseBuffer && APP.noiseBuffer.sampleRate === ctx.sampleRate) return APP.noiseBuffer;
    var len = Math.floor(ctx.sampleRate * 0.8);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.45;
    APP.noiseBuffer = buf;
    return buf;
  }

  /* Professional cinematic UI sound design (WebAudio, no external files).
     Palette: soft film-gate clicks, airy hovers, deep modal whooshes,
     camera-shutter BTS reveal, toggle ticks, success chime, and a
     premium page-load intro swell. Subtle, warm, never noisy. */
  function playUiSound(type) {
    if (!APP.sound) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    if (ctx.state === 'suspended') { ctx.resume().catch(function () {}); }
    try {
      var now = ctx.currentTime + 0.004;
      var master = ctx.createGain();
      master.gain.setValueAtTime(0.85, now);
      // Gentle master tone-shaping: warm low-pass + a touch of room tail
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(4200, now);
      lp.Q.setValueAtTime(0.5, now);
      var delay = ctx.createDelay(0.25);
      delay.delayTime.setValueAtTime(0.11, now);
      var fb = ctx.createGain();
      fb.gain.setValueAtTime(0.10, now); // short cinematic tail
      var wet = ctx.createGain();
      wet.gain.setValueAtTime(0.18, now);
      master.connect(lp);
      lp.connect(ctx.destination);
      lp.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(wet);
      wet.connect(ctx.destination);

      function tone(freq, endFreq, dur, vol, wave, when, attack) {
        when = when || now;
        attack = attack || Math.min(0.02, dur * 0.18);
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = wave || 'sine';
        osc.frequency.setValueAtTime(Math.max(30, freq), when);
        if (endFreq && endFreq !== freq) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), when + dur);
        }
        g.gain.setValueAtTime(0.0001, when);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), when + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
        osc.connect(g); g.connect(master);
        osc.start(when); osc.stop(when + dur + 0.03);
      }

      function air(dur, vol, f1, f2, q, when, typeF) {
        when = when || now;
        var src = ctx.createBufferSource();
        src.buffer = getNoiseBuffer(ctx);
        var flt = ctx.createBiquadFilter();
        flt.type = typeF || 'bandpass';
        flt.Q.setValueAtTime(q || 0.8, when);
        flt.frequency.setValueAtTime(f1, when);
        flt.frequency.exponentialRampToValueAtTime(Math.max(60, f2), when + dur);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, when);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), when + Math.min(0.04, dur * 0.2));
        g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
        src.connect(flt); flt.connect(g); g.connect(master);
        src.start(when); src.stop(when + dur + 0.02);
      }

      if (type === 'click') {
        // Premium film-UI click: soft transient + warm body + tiny air
        air(0.028, 0.014, 2200, 700, 1.1, now, 'bandpass');
        tone(220, 130, 0.10, 0.034, 'sine', now);
        tone(880, 520, 0.035, 0.008, 'triangle', now, 0.004);
        tone(55, 45, 0.08, 0.018, 'sine', now, 0.006);
      } else if (type === 'hover') {
        // Barely-there airy tick
        air(0.02, 0.004, 2600, 1600, 1.4, now, 'bandpass');
        tone(1046.5, 1318.5, 0.035, 0.003, 'sine', now, 0.005);
      } else if (type === 'open') {
        // Modal open: cinematic whoosh up + deep bloom
        air(0.42, 0.016, 320, 2400, 0.7, now, 'bandpass');
        air(0.18, 0.008, 1800, 4200, 0.9, now + 0.02, 'highpass');
        tone(73.42, 146.83, 0.55, 0.038, 'sine', now);
        tone(146.83, 293.66, 0.40, 0.014, 'triangle', now + 0.03);
        tone(587.33, 880, 0.18, 0.004, 'sine', now + 0.08, 0.03);
      } else if (type === 'close') {
        // Modal close: soft downward whoosh
        air(0.26, 0.012, 1800, 260, 0.8, now, 'bandpass');
        tone(196, 82.41, 0.28, 0.024, 'sine', now);
        tone(392, 196, 0.16, 0.006, 'triangle', now, 0.006);
      } else if (type === 'bts') {
        // Camera shutter / reveal: crisp transient + warm reveal chord
        air(0.06, 0.024, 2400, 600, 1.2, now, 'bandpass');
        air(0.18, 0.010, 900, 2200, 0.7, now + 0.03, 'bandpass');
        tone(55, 45, 0.12, 0.030, 'sine', now, 0.003);
        tone(220, 174.61, 0.30, 0.022, 'sine', now + 0.02);
        tone(329.63, 261.63, 0.34, 0.010, 'triangle', now + 0.06);
        tone(523.25, 659.25, 0.22, 0.005, 'sine', now + 0.10, 0.04);
      } else if (type === 'toggle') {
        // Soft switch
        air(0.03, 0.008, 1800, 900, 1.0, now, 'bandpass');
        tone(330, 220, 0.09, 0.020, 'sine', now);
        tone(660, 440, 0.04, 0.005, 'triangle', now, 0.003);
      } else if (type === 'success') {
        // Warm confirmation chime
        tone(392, 392, 0.18, 0.016, 'sine', now, 0.01);
        tone(587.33, 587.33, 0.22, 0.012, 'sine', now + 0.06, 0.01);
        tone(783.99, 783.99, 0.26, 0.008, 'sine', now + 0.12, 0.02);
        air(0.12, 0.004, 1200, 2600, 0.8, now + 0.05, 'bandpass');
      } else if (type === 'intro') {
        // Page-load cinematic intro: deep sub bloom + airy rise + warm chord
        air(1.20, 0.010, 220, 1600, 0.55, now, 'bandpass');
        air(0.60, 0.006, 1800, 4200, 0.7, now + 0.12, 'highpass');
        tone(55, 82.41, 1.40, 0.048, 'sine', now, 0.08);       // sub bloom
        tone(110, 164.81, 1.10, 0.018, 'sine', now + 0.04, 0.08);
        tone(164.81, 246.94, 0.90, 0.010, 'triangle', now + 0.08, 0.06);
        tone(329.63, 392, 0.70, 0.005, 'sine', now + 0.22, 0.08); // gentle lift
        tone(659.25, 783.99, 0.35, 0.003, 'sine', now + 0.35, 0.05);
      } else {
        tone(293.66, 392, 0.08, 0.010, 'triangle', now);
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
      playUiSound('toggle');
    });
    if (themeBtn) themeBtn.addEventListener('click', function () {
      applyTheme(APP.theme === 'dark' ? 'light' : 'dark');
      playUiSound('toggle');
    });
    if (motionBtn) motionBtn.addEventListener('click', function () {
      applyMotion(!APP.motion);
      try { document.dispatchEvent(new CustomEvent('site:motionchange')); } catch(e) {}
      playUiSound('toggle');
    });
    if (soundBtn) soundBtn.addEventListener('click', function () {
      APP.sound = !APP.sound;
      refreshToggleLabels();
      try { localStorage.setItem('site-sound', APP.sound ? 'on' : 'off'); } catch (e) {}
      if (APP.sound) playUiSound('toggle');
    });

    // UI sound on key interactive elements
    document.addEventListener('click', function (e) {
      var el = e.target.closest('a, button, .filter-btn, .chapter-item');
      if (!el) return;
      if (el.id === 'soundToggle') return;
      playUiSound('click');
    }, true);

    // Subtle cinematic hover tick (throttled so it never becomes noisy)
    document.addEventListener('mouseover', function (e) {
      var el = e.target.closest('a, button, .filter-btn, .chapter-item');
      if (!el || el.id === 'soundToggle') return;
      var now = Date.now();
      if (now - APP.lastHoverSound < 160) return;
      APP.lastHoverSound = now;
      playUiSound('hover');
    }, true);

    // Browsers block autoplay: play the page-load swell on the first gesture.
    function playPendingIntro() {
      if (!APP.sound || !APP.introSoundPending || APP.introSoundPlayed) return;
      APP.introSoundPlayed = true;
      APP.introSoundPending = false;
      playUiSound('intro');
    }
    document.addEventListener('pointerdown', playPendingIntro, { once: true, passive: true });
    document.addEventListener('keydown', playPendingIntro, { once: true });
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
        toggle.setAttribute('aria-label', t('menu_close'));
      document.body.classList.add('nav-open');
    }

    function closeNav() {
      if (!nav || !toggle) return;
      nav.classList.remove('is-open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', t('menu_open'));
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
      var grid = qs('.works-grid');
      var count = document.getElementById('worksCount');
      var visible = 0;
      if (grid) grid.classList.toggle('is-filtered', filter !== 'all');
      cards.forEach(function (card) {
        var category = card.getAttribute('data-category');
        var match = filter === 'all' || category === filter;
        if (match) visible++;
        card.classList.toggle('is-hidden', !match);
        card.setAttribute('aria-hidden', match ? 'false' : 'true');
      });
      if (count) count.textContent = String(visible);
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
        var rtl = document.documentElement.dir === 'rtl';
        var step = e.key === 'ArrowRight' ? (rtl ? -1 : 1) : (rtl ? 1 : -1);
        var nextIndex = currentIndex + step;
        if (nextIndex < 0) nextIndex = buttons.length - 1;
        if (nextIndex >= buttons.length) nextIndex = 0;
        buttons[nextIndex].focus();
      });
    });

    applyFilter('all');
  }

  /* =========================================
   * 6b. COLOR GRADING BEFORE/AFTER SLIDER
   * ========================================= */
  function initCompareSlider() {
    var range = document.getElementById('compareRange');
    var before = document.getElementById('compareBefore');
    var handle = document.getElementById('compareHandle');
    var value = document.getElementById('compareValue');
    var container = document.getElementById('compareSlider');
    if (!range || !before || !handle) return;

    function syncImageWidth() {
      var img = before.querySelector('img');
      var media = container ? container.querySelector('.compare__media') : null;
      if (img && media) img.style.width = media.offsetWidth + 'px';
    }

    function setPos(pct) {
      pct = Math.min(100, Math.max(0, Number(pct) || 0));
      before.style.width = pct + '%';
      handle.style.left = pct + '%';
      if (value) value.textContent = Math.round(pct) + '%';
    }
    syncImageWidth();
    setPos(range.value || 50);
    range.addEventListener('input', function () { setPos(range.value); });
    range.addEventListener('change', function () { setPos(range.value); });
    window.addEventListener('resize', function () { syncImageWidth(); setPos(range.value || 50); }, { passive: true });
  }

  /* =========================================
   * 7. VIDEO MODAL (local mp4 / YouTube / Vimeo / external)
   * ========================================= */
  function initVideoModal() {
    var modal = document.getElementById('videoModal');
    var player = document.getElementById('videoModalPlayer');
    var titleEl = document.getElementById('videoModalTitle');
    var closeBtn = document.getElementById('videoModalClose');
    var backdrop = document.getElementById('videoModalBackdrop');
    var externalLink = document.getElementById('videoModalExternal');
    var frameEl = document.getElementById('videoModalFrame');
    var btsLayer = document.getElementById('videoModalBts');
    var btsImg = document.getElementById('videoModalBtsImg');
    var btsLink = document.getElementById('videoModalBtsLink');
    var btsBtn = document.getElementById('modalBtsBtn');
    var btsProgress = document.getElementById('modalBtsProgress');
    var btsLabel = qs('.video-modal__bts-caption .mono', modal);
    var triggers = qsa('[data-video-src]');

    if (!modal || !player || !closeBtn) return;

    var lastTrigger = null;
    var HOLD_MS = 650;
    var holdStart = 0;
    var holdRaf = 0;
    var holdRevealed = false;

    function setBtsRevealed(on) {
      if (holdRevealed === on) return;
      holdRevealed = on;
      if (frameEl) frameEl.classList.toggle('is-bts', on);
      if (btsLayer) btsLayer.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (btsBtn) btsBtn.classList.toggle('is-active', on);
      if (btsLabel) btsLabel.textContent = t(on ? 'bts_revealed' : 'modal_bts_label');
      if (on) { try { playUiSound('bts'); } catch (e) {} }
    }

    function cancelHold() {
      if (holdRaf) { cancelAnimationFrame(holdRaf); holdRaf = 0; }
      holdStart = 0;
      modal.classList.remove('is-holding-bts');
      setBtsRevealed(false);
      if (btsProgress) btsProgress.style.width = '0%';
    }

    function startHold(e) {
      if (!modal.classList.contains('is-open')) return;
      if (e && e.button !== undefined && e.button !== 0) return;
      if (e && e.target && e.target.closest && e.target.closest('a')) return;
      if (holdStart) return;
      holdStart = performance.now();
      modal.classList.add('is-holding-bts');
      function tick(now) {
        if (!holdStart) return;
        var p = clamp((now - holdStart) / HOLD_MS, 0, 1);
        if (btsProgress) btsProgress.style.width = (p * 100).toFixed(1) + '%';
        if (p >= 1) {
          holdStart = 0;
          holdRaf = 0;
          modal.classList.remove('is-holding-bts');
          setBtsRevealed(true);
          return;
        }
        holdRaf = requestAnimationFrame(tick);
      }
      holdRaf = requestAnimationFrame(tick);
    }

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

      cancelHold();
      lastTrigger = config.trigger || document.activeElement;
      player.innerHTML = '';

      // Behind-the-scenes / lighting setup reveal
      if (btsImg) {
        var btsSrc = config.btsSrc || 'ig-bts1.webp';
        btsImg.setAttribute('src', btsSrc);
        btsImg.setAttribute('alt', (APP && APP.lang === 'ar') ? 'ما وراء الكواليس وتجهيز الإضاءة' : 'Behind the scenes — lighting setup');
      }
      if (btsLink) btsLink.href = config.btsLink || 'https://www.instagram.com/p/DYrW0s8jf_a/';
      if (btsLabel) btsLabel.textContent = t('modal_bts_label');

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
        var embedSrc = getEmbedUrl(src, type);
        if (type === 'instagram') {
          embedSrc = embedSrc.replace(/\/?(\?.*)?$/, '/embed/').replace('/embed/embed/', '/embed/');
        }
        iframe.setAttribute('src', embedSrc);
        iframe.setAttribute('title', title);
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        player.appendChild(iframe);
      }

      titleEl.textContent = title;

      // External link (restored: every project can be opened on its original platform)
      if (externalLink) {
        var href = config.external || '';
        if (!href && type === 'instagram') {
          href = src.replace(/\/embed\/?(\?.*)?$/, '/');
        } else if (!href) {
          href = (type === 'local') ? normalizeLocalSrc(src) : buildExternalHref(src, type);
        }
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
      cancelHold();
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

    var currentIndex = -1;

    function openFromTrigger(trigger) {
      if (!trigger) return;
      var src = trigger.getAttribute('data-video-src');
      if (!src) return;
      currentIndex = triggers.indexOf(trigger);
      var card = trigger.closest('.work-card');
      var extEl = card ? card.querySelector('.work-card__ext[href]') : null;
      openModal({
        type: trigger.getAttribute('data-video-type') || 'local',
        src: src,
        title: trigger.getAttribute('data-video-title') || ((APP && APP.lang==='ar') ? 'مشغل الفيديو' : 'Video player'),
        poster: trigger.getAttribute('data-video-poster') || '',
        btsSrc: trigger.getAttribute('data-bts-src') || '',
        external: extEl ? extEl.getAttribute('href') : '',
        btsLink: 'https://www.instagram.com/p/DYrW0s8jf_a/',
        trigger: trigger
      });
    }

    function stepModal(delta) {
      if (!triggers.length) return;
      if (currentIndex < 0) currentIndex = 0;
      else currentIndex = (currentIndex + delta + triggers.length) % triggers.length;
      openFromTrigger(triggers[currentIndex]);
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        openFromTrigger(trigger);
      });
    });

    var prevBtn = document.getElementById('videoPrev');
    var nextBtn = document.getElementById('videoNext');
    if (prevBtn) prevBtn.addEventListener('click', function () { stepModal(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { stepModal(1); });

    closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

    // Idea 5 — Hold to Reveal BTS: hold on the scene or the hint button,
    // the finished frame crossfades smoothly into the BTS / lighting setup.
    [btsBtn, frameEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener('pointerdown', startHold);
    });
    document.addEventListener('pointerup', cancelHold);
    document.addEventListener('pointercancel', cancelHold);
    window.addEventListener('blur', cancelHold);
    if (btsBtn) {
      btsBtn.addEventListener('keydown', function (e) {
        if (e.repeat) return;
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); startHold(); }
      });
      btsBtn.addEventListener('keyup', function (e) {
        if (e.key === ' ' || e.key === 'Enter') cancelHold();
      });
      btsBtn.addEventListener('blur', cancelHold);
    }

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
   * 7b. HOLD TO REVEAL BTS ON WORK CARDS (Idea 5)
   * ========================================= */
  function initCardHoldBts() {
    var HOLD_MS = 650;
    var cards = qsa('.work-card__media[data-bts-src]');

    cards.forEach(function (media) {
      var src = media.getAttribute('data-bts-src');
      var btsImg = document.createElement('img');
      btsImg.className = 'work-card__bts-img';
      btsImg.src = src;
      btsImg.alt = '';
      btsImg.setAttribute('aria-hidden', 'true');
      btsImg.loading = 'lazy';
      media.appendChild(btsImg);

      var timer = null;
      var revealed = false;
      var suppressClick = false;
      var progressRaf = 0;

      function setProgress(p) {
        media.style.setProperty('--hold', String(clamp(p, 0, 1)));
      }

      function reset() {
        if (timer) { clearTimeout(timer); timer = null; }
        if (progressRaf) { cancelAnimationFrame(progressRaf); progressRaf = 0; }
        media.classList.remove('is-holding-bts', 'is-bts-revealed');
        setProgress(0);
        revealed = false;
        // If a long press ended without a click, don't suppress the next tap.
        if (suppressClick) setTimeout(function () { suppressClick = false; }, 400);
      }

      function begin() {
        suppressClick = false;
        if (timer || revealed) return;
        media.classList.add('is-holding-bts');
        var start = performance.now();
        function tick(now) {
          var p = clamp((now - start) / HOLD_MS, 0, 1);
          setProgress(p);
          if (p < 1) progressRaf = requestAnimationFrame(tick);
        }
        progressRaf = requestAnimationFrame(tick);
        timer = setTimeout(function () {
          timer = null;
          revealed = true;
          suppressClick = true;
          media.classList.remove('is-holding-bts');
          media.classList.add('is-bts-revealed');
          setProgress(1);
          try { playUiSound('bts'); } catch (e) {}
        }, HOLD_MS);
      }

      media.addEventListener('pointerdown', function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        begin();
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
        media.addEventListener(ev, reset);
      });
      document.addEventListener('pointerup', reset);
      window.addEventListener('blur', reset);
      media.addEventListener('keydown', function (e) {
        if (e.repeat) return;
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); begin(); }
      });
      media.addEventListener('keyup', function (e) {
        if (e.key === ' ' || e.key === 'Enter') reset();
      });
      media.addEventListener('click', function (e) {
        if (suppressClick) {
          suppressClick = false;
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);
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

      setFeedback(t('form_sending'), 'success');
      var submitButton = form.querySelector('[type="submit"]');
      if (submitButton) submitButton.disabled = true;
      var payload = {};
      new FormData(form).forEach(function (value, key) { payload[key] = value; });
      payload._replyto = emailInput.value.trim();
      payload._subject = 'Portfolio project inquiry';
      fetch('https://formsubmit.co/ajax/hazemamr516@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (response) {
        if (!response.ok) throw new Error('Request failed');
        return response.json();
      }).then(function (result) {
        if (String(result.success) !== 'true') throw new Error('Submission failed');
        form.reset();
        setFeedback(t('form_sent'), 'success');
      }).catch(function () {
        setFeedback(t('form_error'), 'error');
      }).finally(function () {
        if (submitButton) submitButton.disabled = false;
      });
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
        playUiSound('success');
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
      '.grade-compare',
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
    // Keep the hero frame tidy if the image path is ever changed.
    var heroImg = document.getElementById('heroFrameImage');
    if (heroImg) {
      heroImg.addEventListener('error', function () {
        heroImg.style.display = 'none';
        var media = heroImg.closest('.hero-frame__media');
        if (media) {
          media.style.background = 'linear-gradient(135deg, #161618 0%, #242428 100%)';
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
      initCompareSlider,
      initVideoModal,
      initCardHoldBts,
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
