export const siteConfig = {
  name: 'PARMBEER SINGH',
  siteUrl: 'https://parmbeeredits.com',
  title: 'PARMBEER SINGH — Luxury Editorial Studio & Content Systems',
  description: "I don't edit videos. I help people communicate ideas that deserve to be understood.",
  headline: 'I want to become the person clients think with, not just the person they work with.',
  supportingPositioning: 'I want to become the person clients think with, not just the person they work with.',
  promise: "When you press “stop recording,” you shouldn't have to think about what happens next.",
  
  // Real contact credentials
  contactEmail: 'parmbeeredits@gmail.com',
  bookingUrl: 'https://cal.com/parmbeer-edits',
  whatsappNumber: '919906075890',
  get whatsappUrl(): string {
    const text = encodeURIComponent("Hi Parmbeer, let's talk about content.");
    return `https://wa.me/919906075890?text=${text}`;
  },

  // Personal portrait image path
  portraitUrl: '/assets/delivery/p1.webp',
};
