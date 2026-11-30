# Bolo design system — "a letter from home"

Bolo should feel like writing to someone you love, not like operating software. Warm paper, ink, and a marigold, the flower at every Indian doorway and celebration.

The principles below come from accessibility research (contrast, target size, fewer choices). The colour meanings are cultural associations, not hard science: in the deck, say colours were **chosen to feel** warm or calm, not that they are **proven to make you feel** anything.

## Colours

| Token | Hex | Role | Why |
| --- | --- | --- | --- |
| Ivory | `#F7F3EC` | Page background | Paper and letters: familiar, calm, less glare than pure white for older eyes |
| Paper | `#FFFDF8` | Cards | A sheet on the desk; separates content without hard lines |
| Ink | `#14213D` | Text, primary buttons | Fountain-pen ink: serious, trustworthy, high contrast on ivory |
| Marigold | `#E9A23B` | The mic and the one main action | Welcome and celebration in India; the eye goes to it first, so it is used for one thing per screen |
| Teal | `#2A6F6B` | Success, "learned" | Calm confirmation, not loud |
| Rose | `#B23A48` | Errors, "try again" | Gentle, not alarm-red; mistakes shouldn't feel like failure |
| Muted | `#6B6459` | Secondary text | Still passes 4.5:1 contrast on ivory |
| Line | `#E6DED2` | Hairline borders | Structure without clutter |

## Logo

- **Mark:** a speaking profile (a face in ink, mouth open) inside a paper-white circle with an ink ring, and two short **marigold** sound lines coming from the mouth. Drawn for Bolo (inspired by a generic speaking-head pictogram, not traced). App icon: the same mark on an ink rounded square (`public/icon.svg`).
- **Wordmark:** "Bolo" in **Inter Tight ExtraBold** (a free Helvetica-style grotesque), tight letter-spacing (−3.5%). Falls back to Helvetica Neue / Helvetica / Arial.
- **Opening moment:** on the first open of each visit, a plain ivory screen with the mark and wordmark fading up (about 1 s), then the app. Off when the device asks for reduced motion.

## Type

- **Fraunces** (serif): the translated message and headings. Human, letter-like. The message is what she is sending to someone she loves, so it gets the most beautiful type.
- **DM Sans**: buttons, labels, everything functional. Clear and friendly at small sizes.
- **Noto Sans** for every Indian script (Devanagari, Bengali, Telugu, Tamil, Gujarati, Kannada, Malayalam, Odia, Gurmukhi), **Noto Naskh Arabic** for Arabic and **Noto Nastaliq Urdu** for Urdu: every language looks equally cared for; no script falls back to a broken system font.
- Scale: body 18px · live transcript 24px · translated message 28px Fraunces · screen titles 32px. Line height 1.5.

## Spacing and layout

- 8-point grid (8, 16, 24, 32, 48). Generous whitespace: fewer things on screen means faster, calmer decisions (Hick's law).
- **One main action per screen**, in marigold (the mic; on the message card, Send on WhatsApp).
- Tap targets ≥ 56px (Fitts's law; easier for older hands). Pill buttons, 20px card radius, very soft shadow.
- Mobile-first, max width 480px with large, elder-friendly sizes. On computers (mouse, or any screen 1000px+ wide) a compact version: 16px base, 620px column, smaller controls, so the whole composer fits without scrolling.
- Motion: slow and soft (150–200ms fades). The mic ring breathes with her voice. `prefers-reduced-motion` turns motion off.
- Urdu and Arabic switch the whole layout to right-to-left.

## Voice and tone of the words

Warm, short, never "Error". "Say it in your language." "Ready for Bela." "Let's try that once more." "Bolo is busy, trying again…"

## For the deck

- Ivory background, Fraunces ink headings, DM Sans body.
- One marigold highlight per slide: the key number or word.
- Text-first (the judges read words): one idea per slide, short sentences.

## For the video captions

- DM Sans semibold, white text on an ink pill (`#14213D` at 70% opacity).
- The key word highlighted in marigold.
- Max 2 lines, bottom-centre, 48px margin from the bottom edge.
