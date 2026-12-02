# UI redesign review — 3 December 2026

Reviewed on `design/workshop-ui-refinement`, then merged into `main` and deployed with owner approval. Application release: `20d5bf3`. Netlify production deployment: `6b10253ba8512ebb8db9d7d2`. All four deployed access/browser checks passed.

## Direction and Unslop audit

Applied Unslop by [Damir Sokolovsky](https://github.com/heydamir/unslop), CC BY 4.0.
Installed with the Codex skill installer into `.agents/skills/unslop` (locally ignored).
Read its methodology, signs, tokens and visual references. No third-party skill scripts executed.

- Product: service records and daily workshop tasks for garage staff.
- Character: calm, precise, durable.
- World: a workshop service ledger, with paper-like neutral surfaces and legible records.
- Moments: original green/red logo and clearly differentiated job status.
- Signature: registration and job numbers supported by aligned tabular figures.

Audit findings: 8–11px labels/table text, low-contrast secondary text, tracked uppercase labels,
repetitive bordered statistic cards, missing original/mobile branding, decorative login copy,
no reduced-motion policy, and no mobile navigation focus management.

The nine passes addressed spacing, colour, icons, copy, type, layout, details, artwork and motion.
No charts, generated artwork, new primary modules or production demo routes were added.

## Design system

| Role                    | Value                                                                         |
| ----------------------- | ----------------------------------------------------------------------------- |
| Primary forest green    | `#173d2b`                                                                     |
| Controlled brand red    | `#b3262d`                                                                     |
| Warm neutral background | `#f6f6f2`                                                                     |
| Surface                 | `#ffffff`                                                                     |
| Charcoal text           | `#242e29`                                                                     |
| Secondary text          | `#626b65`                                                                     |
| Border                  | `#dce0da`                                                                     |
| Typeface                | Self-hosted Geist Latin variable, OFL included                                |
| Type hierarchy          | 30px page title, 16px section title, 14px body/forms/tables, 12–13px metadata |
| Interaction motion      | 180–200ms, disabled by prefers-reduced-motion                                 |

Core text contrast checks: primary button 12.08:1; secondary text on page 5.09:1;
completed 6.64:1; in-progress 6.57:1; pending 6.07:1; failed 6.38:1.
This is targeted checking, not a full accessibility certification.

The original logo is a lossless crop, with no recolouring, stretching or regenerated lettering.
The white background preserves the source JPEG's soft edges. Transparent extraction was not used
because it would alter those edges. The UI asset has a distinct filename so PDF rendering is unchanged.

## Review and live application

Production: <https://gurkha-automotive-management.netlify.app>. Sign in with your real staff account.
The synthetic preview was stopped after release; it can still be started explicitly for design testing.

### Local review

- Actual application: `npm run dev` → <http://localhost:3000/login> (normal staff authentication).
- Synthetic UI preview: `node scripts/design-preview.mjs` → <http://127.0.0.1:3001/dashboard>.
- Visual checks: `node scripts/check-design.mjs`.

The isolated preview bundles the actual UI components with synthetic data and stubbed server actions.
It does not load environment files or connect to Supabase. Saving, authentication and email delivery
are unavailable there. It is a visual review harness, not a substitute for an authenticated end-to-end test.
It uses the existing transitive esbuild package; no runtime dependencies were added.

Ignored `output/design/` contains before/after dashboard and login screenshots, all responsive screen
captures and the machine-readable verification report. Screens cover desktop 1440px, laptop 1280px,
tablet 768px and mobile 390px. Tables scroll inside named, keyboard-focusable regions.

## Changed files

- `src/app/globals.css`: typography, tokens, shared components, responsive styles and motion.
- `src/components/BrandLogo.tsx`, `public/branding/gurkha-logo-ui.png`, branding README: original artwork.
- `public/fonts/`: Geist and its redistribution license.
- `src/components/Shell.tsx`: navigation, branding, skip link, mobile focus/Escape handling.
- `src/components/GlobalSearch.tsx`: clear action and immediate loading feedback.
- `src/components/ui.tsx`: quieter headings, readable job tables and numerical alignment.
- Login/dashboard pages: branded composition and concise operational copy.
- Customer/vehicle/reminder lists and job detail: copy and table accessibility.
- `scripts/design-preview.mjs`, `scripts/check-design.mjs`: isolated review and regression checks.
- `.gitignore`, `eslint.config.mjs`: exclude the locally installed third-party skill.
- `PROJECT_PROGRESS.md`: actual validation and limitations.

Existing deployment documentation edits and the supplied original JPEG predated this work and were preserved.

## Boundaries

No changes to authentication, server actions, schema, RLS, snapshots, reminder scheduling/delivery,
Resend, PDF generation, environment variables or Netlify configuration. Existing automated domain
and database tests remain the functional regression evidence. Authenticated remote workflows and
real email were deliberately not rerun against production. The screenshot source limits logo sharpness;
a future original vector/high-resolution file would improve it. Physical printing and a complete
screen-reader audit remain outside this visual review.
