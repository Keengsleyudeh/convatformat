---
applyTo: "app/**/*.{ts,tsx,css}"
---
# Convatformat frontend instructions

Build a polished, calm data utility rather than a generic SaaS template. Preserve the existing Next.js App Router structure and keep the landing page server-renderable where possible. Browser-only conversion behavior belongs in client components or browser-safe modules.

## Visual system

- Use Plus Jakarta Sans for display text and Nunito Sans for interface and body text.
- Use neutral surfaces with restrained brand accents: indigo `#5B5FEF`, violet `#7C5CFC`, mint `#35D0BA`, background `#F8FAFC`, text `#111827`, muted `#64748B`, border `#E2E8F0`.
- Design dark mode intentionally around `#0B1020`; do not invert light-mode colors mechanically.
- Centralize colors, spacing, radii, shadows, and transitions as design tokens.
- Keep buttons around 12-14px radius, inputs 12-16px, cards 18-24px, and the main dropzone near 24px. Use subtle borders and shadows.
- Use lucide-react icons where icons are needed. Do not use copyrighted format logos or manually drawn icon substitutes when a suitable icon exists.
- Use the logo as a recognizable brand asset, including a simple favicon.

## Interaction and accessibility

- The converter must support drag and drop plus a keyboard-accessible file picker.
- Maintain visible focus states, semantic elements, useful labels, and `aria-live` status updates.
- Never communicate status by color alone; pair success, warning, and error colors with icons and text.
- Keep primary actions visible on mobile. Stack controls on small screens and allow preview tables to scroll horizontally.
- Use meaningful loading states such as “Reading your dataset...” and “Preparing download...”. Do not fake progress with timers.
- Respect `prefers-reduced-motion`; animations should be brief and functional.
- Do not render user data through `dangerouslySetInnerHTML`.

## Layout guidance

- The landing page should include header, hero, supported formats, capabilities, how it works, privacy, free/support CTA, final CTA, and footer without becoming excessively long.
- The converter should make the next action obvious: file upload, detected metadata, preview when available, output selection, options, conversion, and download.
- Avoid nested cards, oversized marketing layouts, decorative blobs, excessive gradients, and pill-shaped controls that obscure hierarchy.
