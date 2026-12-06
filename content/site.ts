export interface FounderService {
  name: string;
  description: string;
  tag: string;
}

export interface FounderExperience {
  name: string;
  description: string;
  tag: string;
  isFeatured?: boolean;
}

export interface FounderLinkItem {
  id: 'book' | 'whatsapp' | 'email' | 'instagram';
  label: string;
  isPrimary?: boolean;
}

export const founderProfile = {
  name: 'Parmbeer Singh',
  heroAriaLabel: 'Hello — Parmbeer Singh',
  greetings: [
    'Hello',           // English (US, UK, CA, AU, SG)
    'नमस्ते',           // Hindi (India)
    'Bonjour',         // French (France, Belgium, Switzerland, Canada)
    'Hola',            // Spanish (Spain, Mexico, LATAM, US)
    'こんにちは',        // Japanese (Japan)
    'Hallo',           // German (Germany, Austria)
    '你好',             // Mandarin Chinese (China, Singapore, Taiwan)
    '안녕하세요',         // Korean (South Korea)
    'مرحباً',           // Arabic (UAE, Saudi Arabia, MENA)
    'Olá',             // Portuguese (Brazil, Portugal)
    'Ciao',            // Italian (Italy, Switzerland)
    'Goedendag',       // Dutch (Netherlands, Flanders)
    'Grüezi',          // Swiss German (Switzerland)
    'Hej',             // Swedish (Sweden)
    'Hei',             // Norwegian (Norway)
    'Moi',             // Finnish (Finland)
    'Goddag',          // Danish (Denmark)
    'Halló',           // Icelandic (Iceland)
    'Cześć',           // Polish (Poland)
    'Ahoj',            // Czech (Czechia)
    'Dobrý deň',       // Slovak (Slovakia)
    'Szia',            // Hungarian (Hungary)
    'Salut',           // Romanian (Romania)
    'Здравейте',       // Bulgarian (Bulgaria)
    'Вітаю',           // Ukrainian (Ukraine)
    'Здравствуйте',    // Russian (CIS / Global)
    'Γεια σας',        // Greek (Greece, Cyprus)
    'Merhaba',         // Turkish (Turkey)
    'שלום',            // Hebrew (Israel / Tel Aviv tech)
    'سلام',            // Persian / Farsi
    'ನಮಸ್ಕಾರ',          // Kannada (Bangalore)
    'ਸਤ ਸ੍ਰੀ ਅਕਾਲ',    // Punjabi
    'வணக்கம்',          // Tamil
    'నమస్కారం',         // Telugu
    'नमस्कार',          // Marathi
    'નમસ્તે',           // Gujarati
    'নমস্কার',          // Bengali
    'നമസ്കാരം',         // Malayalam
    'آداب',            // Urdu
    'ආයුබෝවන්',         // Sinhala (Sri Lanka)
    'สวัสดี',           // Thai (Thailand)
    'Xin chào',        // Vietnamese (Vietnam)
    'Halo',            // Indonesian (Indonesia)
    'Selamat datang',  // Malay (Malaysia)
    'Kumusta',         // Filipino / Tagalog (Philippines)
    'Jambo',           // Swahili (East Africa)
    'Sawubona',        // Zulu (South Africa)
    'Báwo ni',         // Yoruba (Nigeria)
    'ሰላም',            // Amharic (Ethiopia)
    'Goeiedag',        // Afrikaans (South Africa)
    'Bon dia',         // Catalan (Barcelona)
    'Dia duit',        // Irish (Ireland)
    'Bonġu',           // Maltese (Malta)
    'Tere',            // Estonian (Estonia / Tallinn tech)
    'Sveiki',          // Latvian (Latvia)
    'Labas',           // Lithuanian (Lithuania)
    'Bok',             // Croatian (Croatia)
    'Здраво',          // Serbian (Serbia)
    'გამარჯობა',       // Georgian (Georgia)
    'Բարև',            // Armenian (Armenia)
  ] as const,
  portraitUrl: '/assets/delivery/p1.webp',
  portraitAlt: 'Parmbeer Singh, 20-year-old video editor and creative partner in Bangalore',
  portraitFallbackLabel: 'your photo',
  introLabel: 'Who am I',
  introParagraphs: [
    "Hi! I'm Parmbeer. I'm 20, I live in Bangalore, and I edit video for people who think out loud.",
    'Founders ramble beautifully. Podcasts run two hours with one brilliant minute hiding inside. I like finding that minute.',
    'To me, editing is mostly listening. Where does the story breathe, where does it drag, what makes someone stay for one more second? Do that over 100 videos and you start to see the patterns.',
    "I'd rather be your creative partner than another editor you have to manage. You press record, I take it from there.",
    'Want to make something together? Say hi.',
  ] as const,
  servicesHeading: 'What I do',
  services: [
    {
      name: 'Founder content systems',
      description: 'Strategy and production workflows that keep you publishing',
      tag: '',
    },
    {
      name: 'Short-form retention editing',
      description: 'Reels and Shorts built around pacing and story',
      tag: '',
    },
    {
      name: 'Podcast to short-form',
      description: 'Long conversations cut into clips ready to post',
      tag: '',
    },
    {
      name: 'Personal branding',
      description: 'Brand kits, visual identity and content direction',
      tag: '',
    },
  ] as FounderService[],
  experienceHeading: 'Experience',
  experience: [
    {
      name: 'Tanmai Agency',
      description: 'Video editing and production collaboration',
      tag: '1.5+ yrs',
      isFeatured: true,
    },
    {
      name: 'BIEC Tech Summit 2026',
      description: 'AI and Robotics Pavilion coverage, event recaps',
      tag: 'Events',
    },
    {
      name: 'Jija Hari Singh',
      description: 'Personal branding and storytelling content',
      tag: 'Personal brand',
    },
    {
      name: 'Freelance Goldmine',
      description: 'SaaS and educational content',
      tag: 'SaaS',
    },
    {
      name: 'Black Mamba Boxing',
      description: 'Personal branding for a boxing academy',
      tag: 'Sports',
    },
  ] as FounderExperience[],
  connectHeading: 'Connect with me',
  connectCopy:
    'I reply within 24 hours, usually faster. A rough idea and a few raw clips is a perfectly good place to start.',
  contactLinks: [
    { id: 'book', label: 'book a 20-min call', isPrimary: true },
    { id: 'whatsapp', label: 'whatsapp' },
    { id: 'email', label: 'email' },
    { id: 'instagram', label: 'instagram' },
  ] as FounderLinkItem[],
};

export const siteConfig = {
  name: 'PARMBEER SINGH',
  siteUrl: 'https://parmbeeredits.com',
  title: 'PARMBEER SINGH — Luxury Editorial Studio & Content Systems',
  description: "I don't edit videos. I help people communicate ideas that deserve to be understood.",
  headline: 'I want to become the person clients think with, not just the person they work with.',
  supportingPositioning: 'I want to become the person clients think with, not just the person they work with.',
  promise: "When you press \"stop recording,\" you shouldn't have to think about what happens next.",

  // Real contact credentials
  contactEmail: 'parmbeeredits@gmail.com',
  bookingUrl: 'https://cal.com/parmbeer-edits',
  instagramUrl: 'https://instagram.com/parmbeeredits',
  whatsappNumber: '919906075890',
  get whatsappUrl(): string {
    const text = encodeURIComponent("Hi Parmbeer, let's talk about content.");
    return `https://wa.me/919906075890?text=${text}`;
  },

  // Personal portrait image path
  portraitUrl: '/assets/delivery/p1.webp',
};
