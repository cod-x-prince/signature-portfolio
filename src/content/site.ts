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
    "Hi, I'm Parmbeer. I'm 20 and I live in Bangalore. I've been working with founders on their content for 1.5+ years.",
    "I don't see your video as a job to finish and hand back. I treat it like it's my own project. I think about what it needs, I tell you straight away if something feels off, and I care how it does once it's out.",
    "You've got a business to run, so I take the post-production off your plate. I can help with scripting too. You just shoot, and I handle the rest, so that time goes back into your business.",
    "I'm reliable and I don't make excuses. If something is going to be late, you'll hear it from me first.",
    "I also build things. Websites, mobile apps, Windows apps, AI tools, whatever I can think of. So I understand what it's like to build something from nothing.",
    "Want to work on something together? Let's talk.",
  ] as const,
  servicesHeading: 'What I do',
  services: [
    {
      name: 'Founder content systems',
      description: 'I handle post-production and scripting so all you have to do is shoot.',
      tag: '',
    },
    {
      name: 'Short-form editing',
      description: 'Reels and Shorts made so people watch till the end.',
      tag: '',
    },
    {
      name: 'Podcast to short-form',
      description: 'Long conversations turned into clips that are ready to post.',
      tag: '',
    },
    {
      name: 'Personal branding',
      description: 'Brand kits, visuals and content direction, built around you.',
      tag: '',
    },
  ] as FounderService[],
  experienceHeading: 'Experience',
  experience: [
    {
      name: 'Artmantram',
      description: "Edited videos for what's going to be Bangalore's first art village",
      tag: 'Art village',
      isFeatured: true,
    },
    {
      name: 'Piyush',
      description: 'Tech content creator. Made simple content for his SaaS, Freelance Goldmine, and he got his first sale',
      tag: 'Tech creator',
    },
    {
      name: 'BIEC Tech Summit 2026',
      description: 'AI and Robotics Pavilion coverage and event recaps',
      tag: 'Events',
    },
    {
      name: 'Black Mamba Boxing',
      description: 'Shot, edited and branded it myself, and they loved the first cut',
      tag: 'Sports',
    },
  ] as FounderExperience[],
  connectHeading: 'Connect with me',
  connectCopy:
    "I reply within 24 hours, usually faster. I'd rather talk than text, so book a 20-min call and tell me what you're working on. A rough idea is enough, and we'll figure out the rest together.",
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
  instagramUrl: 'https://instagram.com/parmbeer.creates',
  whatsappNumber: '919906075890',
  get whatsappUrl(): string {
    const text = encodeURIComponent("Hi Parmbeer, let's talk about content.");
    return `https://wa.me/919906075890?text=${text}`;
  },

  // Personal portrait image path
  portraitUrl: '/assets/delivery/p1.webp',
};
