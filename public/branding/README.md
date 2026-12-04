# Original branding required

The supplied prompts refer to a paper job card image, but no image was attached.
Do not fabricate the logo or crossed-Khukuri watermark.

Once the owner supplies the authoritative image, preserve it as original-job-card.png.
Extract the original logo as gurkha-logo.png and watermark as khukuri-watermark.png without redesigning them.
The optional watermark loads when present. The PDF now embeds the supplied application logo described below; the exact paper reference and standalone watermark have not been supplied.
The owner confirmed the address as 23 Whitehill Avenue, Sunshine North.


## Application logo (3 December 2026)

`gurkha-logo-ui.png` is a lossless 522 x 137 crop of the supplied
`gurkha-logo-original.jpeg` (left 94, top 718). The phone controls and
surrounding whitespace were removed. No logo pixels were redrawn, recoloured
or stretched. Its white background is deliberately retained to preserve the
soft JPEG edges; it is displayed on white surfaces. Both the sidebar and job
card PDF use this exact file. PDF generation reads its PNG bytes from the
server bundle and fails if the asset is missing, rather than silently replacing
it with text. Next.js output tracing includes public/branding and public/fonts.
