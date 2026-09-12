# PRODUCT & DEVELOPMENT ROADMAP

## 1. Current Status
- **Phases 1 through 3B.5** are **COMPLETE & LOCKED**.
- Core spatial systems, 6-state signature loader, continuous horizontal runway, section environments, dual cursor engine, and SEO infrastructure are in production-ready condition.

---

## 2. Active Phase: Pre-Launch Media & Asset Polish

The engineering and interaction architecture is complete. The remaining tasks focus on finalizing production assets:

### Media & Content Tasks
- [ ] **Final Showreel Video:** Replace `/public/showreel.mp4` and poster image with the finalized 4K master cut.
- [ ] **Final Portrait Photography:** Replace `/public/assets/p1.png`–`p10.png` with finalized high-resolution studio portraits.
- [ ] **Case Study Video Material:** Replace placeholder test videos (`v.mp4`–`v5.mp4`) with authentic client showcase reels as client NDAs clear.
- [ ] **Social Links & WhatsApp Verification:** Confirm live production phone number in `.env` for `NEXT_PUBLIC_WHATSAPP_NUMBER`.
- [ ] **Custom Domain & Hosting Setup:** Connect `parmbeeredits.com` on Vercel with automatic SSL and CDN caching.

---

## 3. Explicitly Out of Scope (What NOT to Build)

Do **NOT** propose, scaffold, or implement:
- ❌ **AI Chatbots / Concierge Popups:** Explicitly rejected for v1 to preserve the human, luxury editorial mood.
- ❌ **CMS or Database Integrations:** The portfolio is intentionally file-driven via typed TypeScript data in `content/*.ts`.
- ❌ **Blog / Article Platform:** Dilutes the founder-focused positioning.
- ❌ **E-Commerce / Checkout Flows:** Services are strictly custom, high-touch, and booked via Cal.com discovery calls.
- ❌ **Heavy WebGL / Three.js Shaders:** Framer Motion and 3D CSS perspective deliver all required depth with near-zero bundle weight.
