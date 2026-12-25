import { plans } from '../siteConfig';

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  category: string;
  readTime: string;
  publishedAt: string;
  updatedAt: string;
  quickAnswer: string;
  heroImage: string;
  heroAlt: string;
  sections: BlogSection[];
  relatedTemplateIds: Array<'mor-pankh' | 'rajwada-sandhya' | 'gulbahaar'>;
  relatedSlugs: string[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'what-is-a-digital-wedding-invitation',
    title: 'What Is a Digital Wedding Invitation? Complete Guide for Indian Couples',
    metaTitle: 'What Is a Digital Wedding Invitation? Indian Guide',
    metaDescription:
      'Understand what a digital wedding invitation is, how interactive Indian web invites work on WhatsApp, what features they support, and when couples choose them.',
    category: 'Foundations',
    readTime: '5 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    quickAnswer:
      'A digital wedding invitation is an online invitation that couples can share with guests through messaging apps, email, or a direct web link. For Indian weddings, modern web-based invitations go beyond static images or PDFs by presenting multi-function schedules, Google Maps venue pins, background wedding music, bilingual English and Hindi switching, named family envelopes, and real-time RSVP forms in a phone browser with no app download required.',
    heroImage: '/templates/mor-pankh/palace/cover-landscape.webp',
    heroAlt: 'Mor Pankh royal peacock digital wedding invitation cover by Aahvaaan',
    relatedTemplateIds: ['mor-pankh', 'rajwada-sandhya', 'gulbahaar'],
    relatedSlugs: [
      'digital-wedding-invitations-vs-traditional-wedding-cards',
      'how-to-create-a-digital-wedding-invitation-in-india',
      'how-to-share-wedding-invitations-on-whatsapp',
    ],
    sections: [
      {
        heading: 'How Interactive Web Invitations Differ From PDFs and Videos',
        paragraphs: [
          'When couples search for digital wedding invitations in India, they generally encounter three formats: single-image e-cards, multi-page PDF cards, and animated invitation videos. While those formats are quick to send, guests have to zoom in on small text, cannot tap a venue address to open navigation, and cannot submit attendance replies inside the invite itself.',
          'An interactive web invitation works like a dedicated wedding microsite optimised for phone screens. When opened from WhatsApp, it can reveal the celebration date with a cultural opening interaction such as lighting a diya or opening carved palace gates, play background music after guest interaction, and organise every ritual cleanly on one scrollable page.',
        ],
      },
      {
        heading: 'Key Features Useful for Indian Weddings',
        paragraphs: [
          'Indian celebrations typically involve multiple functions, extended family elders who prefer Hindi or regional warmth, and relatives travelling between cities. Interactive web invites are built around these real logistics:',
        ],
        bullets: [
          'Open links for wide family groups plus named family links that greet specific households on the opening screen.',
          'Separate cards for Haldi, Mehendi, Sangeet, Baraat, Vivaah, and Reception with dates, timings, and dress codes.',
          'One-tap Google Maps directions and downloadable calendar (.ics) entries per ceremony.',
          'Optional English and Hindi language switching (EN | हिं) for couple names, blessings, ceremonies, and venues.',
          'Per-event RSVP forms allowing hosts to review headcount and meal or attendance notes in a single dashboard.',
          'Live update support so a revised hall timing or venue pin updates across every previously shared link.',
        ],
      },
      {
        heading: 'Who Digital Wedding Invitations Are Designed For',
        paragraphs: [
          'Digital invitations work well for couples hosting multi-day destination weddings, outstation guests needing travel details, eco-conscious families cutting down physical print runs, or hosts pairing formal printed cards for elders with fast, interactive links for friends and colleagues.',
        ],
      },
    ],
  },
  {
    slug: 'digital-wedding-invitations-vs-traditional-wedding-cards',
    title: 'Digital Wedding Invitations vs Traditional Wedding Cards',
    metaTitle: 'Digital Wedding Invitations vs Traditional Cards',
    metaDescription:
      'An honest comparison of interactive digital wedding invitations and printed Indian wedding cards across personalisation, guest convenience, logistics, and cost.',
    category: 'Planning & Strategy',
    readTime: '5 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    quickAnswer:
      'Traditional printed cards carry tactile heritage for elders and close relatives, while digital wedding invitations excel at instant WhatsApp delivery, clickable Google Maps navigation, bilingual switching, live schedule updates, and organised RSVP tracking—often at a fraction of printing and courier costs.',
    heroImage: '/images/demo-open-link.webp',
    heroAlt: 'Interactive mobile digital wedding invitation screen contrasting open link celebration',
    relatedTemplateIds: ['rajwada-sandhya', 'mor-pankh'],
    relatedSlugs: [
      'what-is-a-digital-wedding-invitation',
      'how-much-does-a-digital-wedding-invitation-cost-in-india',
      'what-to-include-in-an-indian-wedding-invitation',
    ],
    sections: [
      {
        heading: 'Where Traditional Cards Still Shine',
        paragraphs: [
          'Hand-delivering a physical card accompanied by sweets or dry fruits remains deeply meaningful for elders, immediate neighbourhood visits, and close family blessings. Heavy cotton stock, gold foil stamping, and embossed crests hold sentimental keepsake value.',
          'However, printing hundreds of extra boxed cards for colleagues, distant relatives, and outstation friends multiplies paper costs, courier delays, and last-minute anxiety if an address or timing shifts.',
        ],
      },
      {
        heading: 'Where Digital Wedding Invitations Solve Real Pain Points',
        paragraphs: [
          'A structured digital invitation preserves cultural motifs—such as Ganesh Vandana blessings, peacock arches, marigold courtyards, and family compliment blocks—while eliminating logistics bottlenecks:',
        ],
        bullets: [
          'Zero courier or postal delays across cities and countries; relatives abroad receive the same full experience immediately.',
          'Interactive Google Maps links prevent guests from calling the hosts on the wedding morning to ask for directions.',
          'Named guest links still preserve traditional Indian etiquette ("Namaste, Sharma Family") without hand-writing hundreds of envelopes.',
          'Post-publish live updates let hosts correct a ceremony hall or timing without printing correction inserts.',
          'Guests add each function to Google Calendar or Apple Calendar in one tap.',
        ],
      },
      {
        heading: 'The Balanced Hybrid Approach Many Indian Families Use',
        paragraphs: [
          'You do not have to treat it as an all-or-nothing choice. Many couples print a small batch of 30 to 50 boxed cards for immediate elders and ceremonies, and send an interactive Aahvaaan web invitation link to the rest of their guest list and outstation friends.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-create-a-digital-wedding-invitation-in-india',
    title: 'How to Create a Digital Wedding Invitation in India',
    metaTitle: 'How to Create a Digital Wedding Invitation in India',
    metaDescription:
      'Step-by-step guide to creating a personalised interactive digital wedding invitation in India—from picking a cultural theme to adding Hindi text, events, music, and guest links.',
    category: 'Step-by-Step',
    readTime: '6 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    quickAnswer:
      'Creating a digital wedding invitation involves four clear steps: pick an Indian wedding design theme, customise a free draft with couple details, family names, ceremonies, photos, and music, preview the mobile experience including bilingual English/Hindi view and named links, and publish to share via WhatsApp.',
    heroImage: '/templates/shahi-rajwada/hero-mandap.webp',
    heroAlt: 'Rajwada Sandhya royal palace mandap illustration used in digital wedding invitations',
    relatedTemplateIds: ['mor-pankh', 'rajwada-sandhya', 'gulbahaar'],
    relatedSlugs: [
      'what-to-include-in-an-indian-wedding-invitation',
      'how-to-share-wedding-invitations-on-whatsapp',
      'wedding-invitation-wording-examples-in-english-and-hindi',
    ],
    sections: [
      {
        heading: 'Step 1: Choose a Cultural Theme That Fits Your Venue',
        paragraphs: [
          'Start by exploring live interactive demos rather than static thumbnails so you can feel how the opening gate or diya reveal, scroll transitions, and typography read on a smartphone. Heritage venues pair naturally with peacock and palace themes like Mor Pankh or Rajwada Sandhya, while daytime outdoor lawns suit floral styles like Gulbahaar.',
        ],
      },
      {
        heading: 'Step 2: Gather Couple, Family, and Ceremony Details',
        paragraphs: [
          'Before opening the editor, keep a clean checklist handy so everything stays consistent across cards:',
        ],
        bullets: [
          'Bride and groom names, plus optional Hindi spellings if offering a bilingual toggle.',
          'Parents’ and grandparents’ names with proper honorifics (Shri / Smt. / Late Smt.).',
          'Exact ceremony list (Haldi, Mehendi, Sangeet, Vivaah, Reception) with dates, IST timings, dress codes, and Google Maps links.',
          'Curated or custom background music (only use custom audio you own or hold distribution rights for).',
          'A clean CSV or spreadsheet list of key households for named greeting links.',
        ],
      },
      {
        heading: 'Step 3: Preview Your Draft Free Before Paying',
        paragraphs: [
          'On Aahvaaan, you can start a free draft, switch colour palettes, check how Hindi labels fall back gracefully to English where left blank, and test the guest journey on mobile before selecting Starter, Signature, or Luxury at publish time.',
        ],
      },
      {
        heading: 'Step 4: Publish, Share, and Track RSVPs',
        paragraphs: [
          'Once published, you receive both an open link for group broadcasts and unique named links for individual families. Replies flow into your RSVP dashboard, and any timing tweaks within your plan window update live across existing links.',
        ],
      },
    ],
  },
  {
    slug: 'best-digital-wedding-invitation-ideas-for-indian-weddings',
    title: 'Best Digital Wedding Invitation Ideas for Indian Weddings',
    metaTitle: 'Best Digital Wedding Invitation Ideas for Indian Weddings',
    metaDescription:
      'Discover tasteful, culturally grounded digital wedding invitation ideas for Indian weddings—diya reveals, jharokha arches, bilingual blessings, and named guest envelopes.',
    category: 'Design Ideas',
    readTime: '5 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    quickAnswer:
      'The most memorable digital wedding invitations blend cultural ritual with gentle interactivity: tap-to-light diya openings, carved wooden palace gates, dedicated ceremony scene cards, bilingual EN | हिं switching, personalised family greetings, and subtle wedding instrumentals triggered on guest interaction.',
    heroImage: '/templates/gulbahaar/cover-landscape.webp',
    heroAlt: 'Gulbahaar floral rose and jasmine botanical Indian wedding invitation scene',
    relatedTemplateIds: ['gulbahaar', 'mor-pankh', 'rajwada-sandhya'],
    relatedSlugs: [
      'traditional-indian-wedding-invitation-design-ideas',
      'how-to-choose-the-right-digital-wedding-invitation-template',
      'how-to-invite-guests-to-multiple-wedding-functions-digitally',
    ],
    sections: [
      {
        heading: 'Interactive Opening Rituals Over Abrupt Pop-Ups',
        paragraphs: [
          'Rather than dropping guests onto a plain form, opening with a tactile cultural gesture sets the emotional tone right away. Lighting a ceremonial diya to illuminate a lakeside palace or tapping carved wooden elephant doors slowly opens the invitation into your wedding world while respectfully starting background audio only after the guest’s tap.',
        ],
      },
      {
        heading: 'Bilingual & Regional Touches That Include Elders',
        paragraphs: [
          'Younger guests often navigate quickly in English, while parents, grandparents, and older relatives deeply appreciate seeing "|| श्री गणेशाय नमः ||", Hindi couple names, and Devanagari event headings. Adding an EN | हिं switch lets every generation read comfortably without managing two separate invitations.',
        ],
      },
      {
        heading: 'Thoughtful Feature Ideas Guests Actually Use',
        paragraphs: [
          'Avoid cluttered gimmicks that slow down WhatsApp in-app browsers. Focus on details guests appreciate before travelling:',
        ],
        bullets: [
          'Named family welcome envelopes that make uncles, aunts, and family elders feel personally invited.',
          'Mood-matched ceremony illustrations paired with clear dress codes (e.g., Marigold Yellow for Haldi, Emerald for Mehendi).',
          'Scratch-to-reveal date badges and live day countdowns.',
          'Dedicated travel and nearby stay notes alongside direct Google Maps buttons.',
        ],
      },
    ],
  },
  {
    slug: 'what-to-include-in-an-indian-wedding-invitation',
    title: 'What to Include in an Indian Wedding Invitation?',
    metaTitle: 'What to Include in an Indian Wedding Invitation?',
    metaDescription:
      'Complete checklist of everything an Indian wedding invitation should include—Ganesh Vandana, family lineages, function timings, dress codes, travel notes, and RSVP details.',
    category: 'Checklists & Etiquette',
    readTime: '5 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    quickAnswer:
      'A complete Indian wedding invitation includes an auspicious invocation (such as Ganesh Vandana), both sets of parents’ and grandparents’ names, the couple’s names, individual ceremony dates, timings, venues, Google Maps links, dress codes, family compliment blocks, travel/stay guidance, RSVP options, and host contact numbers.',
    heroImage: '/images/demo-named-envelope.webp',
    heroAlt: 'Personalised named Indian wedding invitation welcome screen for Sharma Family',
    relatedTemplateIds: ['mor-pankh', 'rajwada-sandhya'],
    relatedSlugs: [
      'wedding-invitation-wording-examples-in-english-and-hindi',
      'wedding-invitation-checklist-for-indian-couples',
      'how-to-invite-guests-to-multiple-wedding-functions-digitally',
    ],
    sections: [
      {
        heading: 'Essential Family & Cultural Information',
        paragraphs: [
          'In Indian weddings, the invitation is a formal family welcome as much as a calendar notice. Double-check spelling and honorifics carefully before sharing:',
        ],
        bullets: [
          'Auspicious opening blessing (e.g., || श्री गणेशाय नमः || or regional equivalent).',
          'Host elders and grandparents’ names (with appropriate Late / स्व. markers where customary).',
          'Groom’s and bride’s full names with parents’ names clearly listed on separate family blocks.',
          '"With Best Compliments From" listing extended uncles, aunts, siblings, or loving family groups.',
        ],
      },
      {
        heading: 'Function-by-Function Practical Details',
        paragraphs: [
          'Every event listed on the card should answer four questions at a glance: What, When, Where, and What to Wear. Adding exact start times (e.g., Baraat Assembly 4:30 PM IST followed by Pheras at 7:00 PM IST), clickable Google Maps venue pins, and optional dress codes cuts down dozens of repeat phone calls.',
        ],
      },
      {
        heading: 'Logistics, Travel & RSVP Instructions',
        paragraphs: [
          'For outstation guests, include nearest airport and railway distances, recommended nearby hotels, an RSVP deadline, and one or two calm family contact numbers. Digital platforms make this effortless because travel sections sit neatly below the events without overcrowding a single paper sheet.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-invite-guests-to-multiple-wedding-functions-digitally',
    title: 'How to Invite Guests to Multiple Wedding Functions Digitally',
    metaTitle: 'Invite Guests to Multiple Wedding Functions Digitally',
    metaDescription:
      'Learn how to organise Haldi, Mehendi, Sangeet, Baraat, Vivaah, and Reception cleanly inside a digital wedding invitation and manage per-event guest RSVPs.',
    category: 'Guest Management',
    readTime: '5 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    quickAnswer:
      'To invite guests cleanly across multiple wedding functions digitally, display each ceremony (Haldi, Mehendi, Sangeet, Vivaah, Reception) on its own dated card with venue maps, pair WhatsApp group links with personalised named household links, and collect per-event RSVP checkboxes so catering and seating stay accurate.',
    heroImage: '/templates/mor-pankh/palace/cer-haldi.webp',
    heroAlt: 'Haldi ceremony illustrated scene card inside an Indian digital wedding invitation',
    relatedTemplateIds: ['mor-pankh', 'rajwada-sandhya', 'gulbahaar'],
    relatedSlugs: [
      'how-to-share-wedding-invitations-on-whatsapp',
      'what-to-include-in-an-indian-wedding-invitation',
      'best-digital-wedding-invitation-ideas-for-indian-weddings',
    ],
    sections: [
      {
        heading: 'Why Flat Cards Get Confusing Across 3–5 Ceremonies',
        paragraphs: [
          'When Haldi at 10:30 AM is in a garden lawn, Sangeet at 7:30 PM is in a ballroom, and Pheras are the next morning at a different palace courtyard, squeezing all addresses into one static graphic makes guests squint and mix up venues.',
          'Dedicated digital event cards separate each ritual visually with its own title, tagline, date, time, venue pin, and dress code—plus a per-event "Add to Calendar" file so guests never miss a morning ceremony.',
        ],
      },
      {
        heading: 'Managing Different Guest Circles Smoothly',
        paragraphs: [
          'In practice, couples often split announcements between close families (invited to every function) and reception or wedding-day guests:',
        ],
        bullets: [
          'Use Open Links for broad family, college, or office WhatsApp groups celebrating the primary wedding and reception.',
          'Generate Named Links for VIP elders, close relatives, and outstation households with personalised welcome cards and custom WhatsApp notes specifying their stay.',
          'Enable per-event RSVP selection (Haldi, Sangeet, Vivaah, Reception) inside the invitation form so hosts know exact attendance counts per function rather than guessing from a single Yes/No.',
        ],
      },
    ],
  },
  {
    slug: 'wedding-invitation-wording-examples-in-english-and-hindi',
    title: 'Wedding Invitation Wording Examples in English and Hindi',
    metaTitle: 'Wedding Invitation Wording Examples: English & Hindi',
    metaDescription:
      'Copy-ready traditional, warm, and modern Indian wedding invitation wording examples in English and Hindi for WhatsApp messages, family blessings, and couple notes.',
    category: 'Wording & Copy',
    readTime: '6 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    quickAnswer:
      'Effective Indian wedding invitation wording balances warmth and clarity: open with a brief family blessing ("Together with our families" or "|| श्री गणेशाय नमः ||"), state the couple names clearly, keep event descriptions joyful and concise, and tailor WhatsApp messages politely to match the recipient household.',
    heroImage: '/templates/shahi-rajwada/card-vivaah.webp',
    heroAlt: 'Traditional Indian Vivaah wedding ceremony illustration in maroon and gold',
    relatedTemplateIds: ['rajwada-sandhya', 'mor-pankh'],
    relatedSlugs: [
      'how-to-share-wedding-invitations-on-whatsapp',
      'what-to-include-in-an-indian-wedding-invitation',
      'what-is-a-digital-wedding-invitation',
    ],
    sections: [
      {
        heading: 'Formal Family Wording (English)',
        paragraphs: [
          'Use this classic phrasing when parents are hosting the main ceremony:',
          '"With the blessings of Smt. & Shri [Grandparents’ Names], Mrs. [Mother] & Mr. [Father] joyfully invite you and your family to grace the auspicious wedding ceremony of their son/daughter [Name] with [Partner’s Name] on [Date] at [Venue]. Your presence and blessings mean the world to us."',
        ],
      },
      {
        heading: 'Traditional Hindi Blessing & Invitation Lines',
        paragraphs: [
          'For bilingual invitations or elder-focused WhatsApp forwards, clean Devanagari prose feels immediately respectful:',
        ],
        bullets: [
          'Opening Invocation: "|| श्री गणेशाय नमः || वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥"',
          'Family Welcome: "परमपिता परमेश्वर की असीम अनुकम्पा से हमारे परिवार में शुभ विवाह का मांगलिक अवसर आया है। सपरिवार पधारकर वर-वधू को स्नेह एवं आशीर्वाद प्रदान करें।"',
          'Short WhatsApp Note (Hindi): "नमस्ते [Family Name], हमें आपको [Bride] और [Groom] के शुभ विवाह में आमंत्रित करते हुए अत्यंत हर्ष हो रहा है। कृपया नीचे दिए गए लिंक पर निमंत्रण देखें व अपना RSVP दर्ज करें।"',
        ],
      },
      {
        heading: 'Warm Modern Couple Note (A Note From Us)',
        paragraphs: [
          '"Two families, countless memories, and one celebration we cannot wait to share with you. All we ask is your love, your blessings, and your brightest smile on the dance floor—please open our link for ceremony timings, map directions, and your RSVP."',
        ],
      },
    ],
  },
  {
    slug: 'how-to-share-wedding-invitations-on-whatsapp',
    title: 'How to Share Wedding Invitations on WhatsApp',
    metaTitle: 'How to Share Wedding Invitations on WhatsApp Properly',
    metaDescription:
      'Best practices for sharing wedding invitations on WhatsApp—preview cards, timing, named family links vs group links, polite follow-ups, and avoiding broken crops.',
    category: 'WhatsApp Etiquette',
    readTime: '5 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    quickAnswer:
      'Share digital wedding invitations on WhatsApp by pairing a short warm message with your invite link so the recipient sees the clean rich preview card (couple names, date, and cover artwork). Use named links for close households and elders, reserve open links for family or friend groups, and send reminders politely without spamming.',
    heroImage: '/images/demo-open-link.webp',
    heroAlt: 'WhatsApp-ready open link mobile wedding invitation preview by Aahvaaan',
    relatedTemplateIds: ['mor-pankh', 'gulbahaar'],
    relatedSlugs: [
      'how-to-invite-guests-to-multiple-wedding-functions-digitally',
      'wedding-invitation-wording-examples-in-english-and-hindi',
      'wedding-invitation-checklist-for-indian-couples',
    ],
    sections: [
      {
        heading: 'Why Sending a Web Link Beats Heavy PDF or Video Forwards',
        paragraphs: [
          'WhatsApp heavily compresses videos and leaves multi-page PDFs requiring manual downloads on mobile data. A lightweight invitation link displays an automatic Open Graph preview thumbnail alongside your message and opens instantly inside the phone browser with crisp typography and working buttons.',
        ],
      },
      {
        heading: 'Practical Timeline & Message Etiquette',
        paragraphs: [
          'Follow simple, courteous WhatsApp habits so elders and friends feel cared for rather than added to a cold broadcast:',
        ],
        bullets: [
          'Start with Elders One-on-One: Call or voice-note close uncles, aunts, and grandparents, then send their personalised named family link directly.',
          'Check Link Preview Before Sending: Paste your URL in a private draft chat and wait 2 seconds until the wedding preview card loads before hitting send.',
          'Group Broadcasts Clearly: Use your open link inside college, workplace, or distant community WhatsApp groups alongside a warm couple note.',
          'Gentle Reminders: Use tailored follow-ups ("Kindly confirm your RSVP for seating", "Venue timing update", or a "Looking forward to welcoming you tomorrow" note) only for pending guests.',
        ],
      },
    ],
  },
  {
    slug: 'traditional-indian-wedding-invitation-design-ideas',
    title: 'Traditional Indian Wedding Invitation Design Ideas',
    metaTitle: 'Traditional Indian Wedding Invitation Design Ideas',
    metaDescription:
      'Explore authentic Indian heritage motifs for digital wedding invitations—peacock feathers, Rajasthani jharokhas, lotus ponds, marigold torans, and archival serif typography.',
    category: 'Design Ideas',
    readTime: '5 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    quickAnswer:
      'Classic traditional Indian wedding design elements include deep emerald, royal maroon, and warm ivory palettes, antique gold filigree, lotus and peacock illustrations, carved palace gates, hanging marigold garlands, and heritage serif paired with Devanagari script.',
    heroImage: '/templates/shahi-rajwada/courtyard.webp',
    heroAlt: 'Rajasthani palace courtyard with marigold torans and fountain illustration',
    relatedTemplateIds: ['mor-pankh', 'rajwada-sandhya', 'gulbahaar'],
    relatedSlugs: [
      'best-digital-wedding-invitation-ideas-for-indian-weddings',
      'how-to-choose-the-right-digital-wedding-invitation-template',
      'wedding-invitation-wording-examples-in-english-and-hindi',
    ],
    sections: [
      {
        heading: 'Iconic Heritage Motifs That Translate Beautifully to Mobile',
        paragraphs: [
          'Traditional print artistry—especially Rajasthani miniature paintings, Mughal scalloped arches, Tanjore gold borders, and lotus pond motifs—adapts richly to vertical mobile scrolling when layered thoughtfully over parchment ivory and deep jewel tones.',
        ],
        bullets: [
          'Mor Pankh (Peacock & Lotus Heritage): Deep peacock teal (#0E4D4F) paired with antique gold filigree and moonlit water reflections.',
          'Rajwada Sandhya (Palace Courtyard): Warm parchment ivory, royal maroon scrolls (#5A0E24), jharokha arches, and carved wooden entrance doors.',
          'Gulbahaar (Garden & Floral Elegance): Hand-painted roses, jasmine garlands, terrace swings, and dusty rose courtyard borders.',
        ],
      },
      {
        heading: 'Typography & Contrast Rules for Mobile Elders',
        paragraphs: [
          'Overly ornate cursive scripts can become hard to read on phone screens. Pair one refined display serif (such as Cormorant Garamond or Cinzel) for couple names with clear high-contrast body text and proper Noto Serif Devanagari for Hindi passages so guests of every age read effortlessly.',
        ],
      },
    ],
  },
  {
    slug: 'how-much-does-a-digital-wedding-invitation-cost-in-india',
    title: 'How Much Does a Digital Wedding Invitation Cost in India?',
    metaTitle: 'Digital Wedding Invitation Cost in India | Guide',
    metaDescription:
      'Transparent breakdown of digital wedding invitation pricing in India—comparing free DIY images, bespoke studio retainers, and structured interactive platforms like Aahvaaan.',
    category: 'Pricing & Budget',
    readTime: '5 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    quickAnswer:
      `In India, digital wedding invitations typically range from basic DIY static graphics, to mid-range interactive web invites like Aahvaaan (from ${plans.starter.priceDisplay} to ${plans.luxury.priceDisplay} inclusive of GST), up to custom agency retainers or printed boxed suites costing much more. Interactive templates give you live updates, maps, music, named guest links, and RSVPs at a transparent one-time price.`,
    heroImage: '/templates/mor-pankh/palace/cer-vivaah.webp',
    heroAlt: 'Mor Pankh Vivaah royal wedding ceremony scene illustration',
    relatedTemplateIds: ['mor-pankh', 'rajwada-sandhya'],
    relatedSlugs: [
      'digital-wedding-invitations-vs-traditional-wedding-cards',
      'how-to-create-a-digital-wedding-invitation-in-india',
      'how-to-choose-the-right-digital-wedding-invitation-template',
    ],
    sections: [
      {
        heading: 'What Drives Pricing Differences',
        paragraphs: [
          'When comparing quotes, look closely at whether you are buying a flat single-use file or a hosted interactive invitation that remains editable after you share it:',
        ],
        bullets: [
          'Static e-cards / PDF templates: Cheapest upfront, but cannot track RSVPs, play audio, or update typos after forwarding.',
          'Video animations: Often charge per revision or per name customisation, making personalised family invites costly.',
          'Interactive web platforms (like Aahvaaan): One transparent one-time plan covers all templates, open WhatsApp link, interactive reveal, maps, calendar, bilingual switching, RSVP inbox, and post-publish live updates.',
        ],
      },
      {
        heading: 'Transparent Plan Breakdown on Aahvaaan',
        paragraphs: [
          'On Aahvaaan, creating and previewing a draft is completely free. You pay only at publish time based on how many personalised household links and live updates you need (all prices inclusive of GST):',
        ],
        bullets: [
          `${plans.starter.name} (${plans.starter.priceDisplay}): ${plans.starter.namedLinks} named link, ${plans.starter.liveUpdates} live update, ${plans.starter.windowMonths}-month edit window, curated music, and support within ${plans.starter.supportHours} hours.`,
          `${plans.signature.name} (${plans.signature.priceDisplay}): ${plans.signature.namedLinks} named links, ${plans.signature.liveUpdates} live updates, ${plans.signature.windowMonths}-month edit window, custom audio upload, and support within ${plans.signature.supportHours} hours.`,
          `${plans.luxury.name} (${plans.luxury.priceDisplay}): ${plans.luxury.namedLinks} named links, unlimited live updates, ${plans.luxury.windowMonths}-month edit window, custom audio, custom palette & typography guidance, and a 1-on-1 WhatsApp setup call.`,
        ],
      },
    ],
  },
  {
    slug: 'wedding-invitation-checklist-for-indian-couples',
    title: 'Wedding Invitation Checklist for Indian Couples',
    metaTitle: 'Wedding Invitation Checklist for Indian Couples',
    metaDescription:
      'A practical pre-send checklist for Indian couples—finalise guest lists, verify Hindi/English spellings, double-check ceremony times, test maps pins, and configure RSVPs.',
    category: 'Checklists & Etiquette',
    readTime: '5 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    quickAnswer:
      'Before sending your wedding invitation, verify four essentials: complete guest segmentation (open groups vs named families), exact spelling of elder and couple names in English and Hindi, verified ceremony timings and clickable Google Maps links, and an active RSVP form with phone test checks.',
    heroImage: '/templates/gulbahaar/swing.webp',
    heroAlt: 'Gulbahaar floral garden swing illustration inside wedding invitation',
    relatedTemplateIds: ['gulbahaar', 'mor-pankh'],
    relatedSlugs: [
      'what-to-include-in-an-indian-wedding-invitation',
      'how-to-share-wedding-invitations-on-whatsapp',
      'how-to-invite-guests-to-multiple-wedding-functions-digitally',
    ],
    sections: [
      {
        heading: '6 to 8 Weeks Before the Wedding: List & Draft Prep',
        paragraphs: [
          'Consolidate both families’ guest lists into one shared sheet early so duplicate entries and missing household honorifics are spotted ahead of time.',
        ],
        bullets: [
          'Separate VIP elders & close households needing personalised named links.',
          'Confirm exact spellings of parents, grandparents, and family compliment groups in both English and Hindi.',
          'Confirm all ceremony titles, dress codes, and host phone contacts.',
        ],
      },
      {
        heading: 'Final Pre-Publish Mobile Verification',
        paragraphs: [
          'Because most guests open invitations on Android or iPhone via WhatsApp, test the actual preview on a phone before clicking Publish:',
        ],
        bullets: [
          'Tap every Google Maps "Get Directions" button to confirm it points to the correct hotel entrance or lawn.',
          'Download an .ics calendar event to ensure timings match Asia/Kolkata (IST) cleanly.',
          'Test the EN | हिं toggle across couple names, shloka, events, and venue labels.',
          'Confirm your selected curated track or licensed custom audio plays cleanly only after opening interaction.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-choose-the-right-digital-wedding-invitation-template',
    title: 'How to Choose the Right Digital Wedding Invitation Template',
    metaTitle: 'How to Choose a Digital Wedding Invitation Template',
    metaDescription:
      'Compare palace heritage, royal Rajasthani courtyard, and botanical garden digital wedding invitation templates to match your venue, wardrobe palette, and ceremony mood.',
    category: 'Design Ideas',
    readTime: '5 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    quickAnswer:
      'Choose your digital wedding invitation template by matching three things: your wedding setting (palace night vs daytime garden), your wardrobe/decor palette, and the opening ritual your guests will enjoy—testing each candidate in live interactive demo mode on your phone before starting your draft.',
    heroImage: '/templates/mor-pankh/palace/cover-landscape.webp',
    heroAlt: 'Comparison showcase of Aahvaaan royal wedding invitation template architecture',
    relatedTemplateIds: ['mor-pankh', 'rajwada-sandhya', 'gulbahaar'],
    relatedSlugs: [
      'traditional-indian-wedding-invitation-design-ideas',
      'best-digital-wedding-invitation-ideas-for-indian-weddings',
      'how-to-create-a-digital-wedding-invitation-in-india',
    ],
    sections: [
      {
        heading: 'Match the Template Architecture to Your Celebration Style',
        paragraphs: [
          'Every Aahvaaan design shares the same reliable engine—named links, music, Google Maps, calendar downloads, EN | हिं toggle, and RSVP tracking—while offering distinct visual storytelling:',
        ],
        bullets: [
          'Mor Pankh (Deep Peacock Teal & Antique Gold): Opens with a moonlit lake where guests light a ceremonial diya to awaken a golden palace. Suits grand traditional evenings and lotus/peacock motifs.',
          'Rajwada Sandhya (Royal Maroon & Parchment Ivory): Opens through carved wooden elephant palace gates with unfurling family scrolls and jharokha arches. Ideal for Rajasthani heritage venues and ceremonial pomp.',
          'Gulbahaar (Rose, Jasmine & Botanical Ivory): Features painted rose borders, courtyard gardens, and daytime-to-dusk floral charm—great for garden pheras, intimate resorts, and pastel bridal palettes.',
        ],
      },
      {
        heading: 'Test Colourways and Demo Mode First',
        paragraphs: [
          'You do not have to guess from a thumbnail. Open each template detail page to switch between curated colourways live, or explore `/demo` for Mor Pankh, Rajwada Sandhya, and Gulbahaar on your mobile browser before creating a free draft.',
        ],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
