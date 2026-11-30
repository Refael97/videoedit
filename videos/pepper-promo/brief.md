# pepper-promo: spec promo for PEPPER (pepper.co.il)

- **Skill:** `brand-flow-promo`. 16:9, 1920×1080, 60 fps, 30.4 s, no narration.
- **Captured:** 30/11/2026 from `https://www.pepper.co.il` (home page: screenshots in `assets/raw/`, HTML saved as `assets/raw/home.html`).
- **Files:** `promo.html` + `promo.js` (one `draw(t)`), `mix.py` (audio bed), `tools/shots.cjs` (stills), `tools/seq.cjs` (motion-blur samples).
- **Spec ad:** the user's own work, not an official PEPPER / Leumi ad. The credit line on the last frame says so.

## Brand
| Item | Value | Source |
|---|---|---|
| Logo | `PEPPER.` wordmark, one SVG path per letter | inline SVG in the site's footer (`aria-label="לוגו PEPPER by leumi"`) |
| Pink | `#FB48C4`, pale `#FFE7F7` | the logo SVG fills in the page |
| Lime | `#C8FB00` | sampled from the credit-card product image |
| Dark | `#303030` | sampled from the savings product image |
| Type | Heebo 300/400/700/900 | **mine**: the site uses the licensed "Pepper Neo" |

## Every text and number on screen
| On screen | Source | Status |
|---|---|---|
| כל מה שצריך מבנק, רק בפשוט יותר | site headline (and page title) | real |
| Product names: חשבון עו״ש, כרטיסי אשראי, חסכונות, ניתוח הוצאות ותקציב, מט״ח, הלוואות | site product carousel | real |
| "השקעות" (card label) | site says "חשבון השקעות ב-PEPPER" | shortened by me |
| The seven product card images | `pepper/s3fs-public/carousell/info_card_*.png` | real (the amounts inside them are the site's own demo figures) |
| Eight photos | `mainBanner/*.webp` (6), `campaign_slider/Campaign.png`, `aboutUS/about_us.webp` | real |
| פותחים בכמה דקות מהנייד, פרטי או משותף. | "פותחים את החשבון בכמה דקות מהנייד, פרטי או משותף" | real, shortened |
| ₪0 עמלות עו״ש בסיסיות / אין עמלות עו״ש בסיסיות | FAQ: "ב-PEPPER אין עמלות עו״ש בסיסיות" | real. The count-down from ₪25 is an animation, not a claim about another bank |
| עוקבים אחר החיובים, חוסמים אם צריך. | credit-card card text | real, shortened |
| 3–6 ימי עסקים והכרטיס אצלך בבית | FAQ: "תוך 3-6 ימי עסקים הכרטיס יגיע אליך עם שליח עד הבית" | real |
| פטור מדמי כרטיס | credit-card card text | real |
| קצת בכל פעם. אפשר כמה חסכונות במקביל. | savings card text + FAQ | real, joined by me |
| חיסכון גדול מתחיל בשקל אחד קטן | savings card text | real |
| מתחילים לשים כסף בצד | savings card text ("להתחיל לשים כסף בצד") | real, rephrased |
| אפס עמלות. / מקסימום שליטה. / מינימום מאמץ. | site: "מקסימום שליטה. מינימום מאמץ. אפס עמלות." | real; which product each sits on is my pairing |
| הגיע הזמן להבין בכסף שלך | site | real |
| חשבון בנק דיגיטלי של לאומי. מנהלים את הכסף מהנייד. | "PEPPER הוא חשבון בנק דיגיטלי של לאומי, שמאפשר לך לנהל את הכסף מהנייד" | real, shortened |
| כל מה שצריך לניהול חשבון + chips (עו״ש, חשבון משותף, כרטיס אשראי, הלוואות, מט״ח, חסכונות, העברות כספים, מסחר בניירות ערך) | FAQ "אילו שירותים ומוצרים אתם מציעים?" | real |
| 24/6 · הצ׳אט שלנו זמין לך · כן, גם ב־3:00 בבוקר. | about text | real |
| שירותים ומוצרים | site menu | real |
| פתיחת חשבון (title and button), פתיחת חשבון באפליקציה | site buttons | real |
| בחינם · דקות · 16+ | FAQ: "פתיחת החשבון היא בחינם ולוקחת כמה דקות", "אפשר לפתוח חשבון מגיל 16" | real; the three-cell layout and the sub-labels are mine |
| מה צריך כדי להצטרף? + אפליקציית PEPPER, תעודת זהות, צילום שלך עם הנייד לזיהוי, כמה דקות פנויות | FAQ "מה צריך כדי להצטרף?" | real |
| "1 / 7 … 3 / 7" photo counters, "01 / 07 … 03 / 07" labels | – | **mine** |
| The spinner, the check mark, "החשבון נפתח." and "ברוכים הבאים ל־PEPPER" | – | **mine** (an illustration of the flow; the real account opens in the app, not in a web card) |
| ספק אד · נוצר על ידי רפאל לוי · @refaelleviii · לא פרסומת רשמית של PEPPER | – | mine |

## Not shown on purpose
- Grants, vouchers and interest-free loans listed in the site footer: they are conditional offers with terms.
- Loans as a beat of their own (the site attaches a legal warning to loans); "הלוואות" appears only as a product name.

## Storyboard (as built)
| Time | Beat |
|---|---|
| 0–2.3 | Logo: rings tighten, each letter's outline draws, the fill lands; the logo parks small at the top |
| 2–4.6 | Stage: the seven product cards in one 3D row, eight photos floating around, the site headline word by word |
| 4.6–15.4 | Three products (עו״ש, אשראי, חסכונות): the camera flies to the card, text and a counting number beside it, the card becomes a full-frame photo with a two-word line and a glass bar, then closes back |
| 15.3–18 | Brand pink grows out of the last card; eight photos spin on a ring and settle on one; "הגיע הזמן להבין בכסף שלך" |
| 17.3–24 | The chosen photo travels into a space of details: title, photo strip, service chips, the 24/6 chat card, six product tiles, a large photo flying past, the "פתיחת חשבון" card |
| 24–27.6 | Opening the account: cursor clicks, the button grows into a pink card, the checklist, confirm click, spinner, check mark |
| 27.6–30.4 | The card shrinks into the logo's own dot; the letters draw out of it; headline; credit |

## Sound
- Score: `assets/audio/music_bit.mp3`, the track already used in `videos/bit-spec` (no new spend). A dedicated score would cost about 900 ElevenLabs credits; not generated.
- Effects: the skill's five files, one per hit (`mix.py`). Measured −15.0 LUFS.

## Not done
- "Living photos" (a video model turning the site photos into clips): paid, not requested. The full-frame photos are stills with a slow push.
- The Airbnb reference reel is not in the repo, so the frames were checked against the written breakdown in the skill, not against the video itself.
- 16 distinct real visuals are used (8 photos, 7 product images, the leopard texture); the skill aims for 20 photos, the home page has fewer.
