# Portfolio, second-round review

## Result

The five projects now occupy full-width blue `#1247A6`, green `#0C5A4F`, orange `#B83A14`, yellow `#F2B61F` and navy `#101B3F` fields. The opening is deep petrol; the closing is pale blue. Headings use one colour, captions use the body sans, and the numbered labels, separators and requested slogans are gone.

Figures are static HTML, available without JavaScript. At 1440 px the main SVGs are 1267 px wide. QIT uses the supplied normal distribution parameters, both limits and Cpk 1.43. Spectra plots every supplied measured point (559) and fitted point (519), with a marked unexplained peak at 3676 cm⁻¹. Baton shows the real 130-step run, 94-turn stop and four-second handover. Vortex explicitly identifies its drawing as a behaviour diagram, not a measurement. The slide pair is the actual before and after, not a substitute chart.

The trace enters each figure and leaves in a smooth sweep. Its segments meet in static HTML rather than being joined by a script at runtime. Scroll position controls a single drawing front; reduced motion and no JavaScript show the complete trace. Offscreen strokes receive no per-frame style updates. No content fades in or depends on the animation.

Evidence uses close crops, not entire unreadable screens. QIT remains `assets/qit.webp`, ready for replacement. The Baton banner is removed as requested. Vortex includes only progress/status, without the private folder path. On phones, slide details have local horizontal scrolling and full-image links: shrinking the entire original again would defeat the readability request. The slides retain the source's resolution, so enlarging them cannot add detail that was never supplied.

## Three visual rounds

Every round inspected all five projects at **1440, 820 and 390 px**, complete and with the figure halfway drawn. Contact sheets combine all fifteen project/width combinations in each state. Individual source captures remain in `anh/`.

| Round | Three weakest things | Fixes |
| --- | --- | --- |
| 1 | Mobile unexplained peak was not explicit; evidence text shrank too far; short trace pieces drew ahead of the main figure. | Added a peak marker and mobile label; tighter mobile evidence crops and scrollable slide details; a single ordered drawing front. |
| 2 | Wide slide details expanded the phone page; trace joins had small kinks; normalised dashes with non-scaling strokes left fragments. | Set slide grid items' minimum width to zero and confined scrolling locally; straightened the join tangents; normalised scaling strokes and explicitly removed zero-ink fragments. |
| 3 | Slide-scrolling guidance appeared below the pair; QIT's axis did not state its unit; the caption under Vortex's small crop was too narrow. | Moved guidance before the slides; added dB plus explicit limits in the caption; widened the caption independently of the crop. |

Viewed sheets: `anh/second-1-rest.jpg` / `half.jpg`, `second-2-rest.jpg` / `half.jpg`, and `second-3-rest.jpg` / `half.jpg`. Confirmation passes are in `second-4-rest.jpg` / `half.jpg` and `second-5-rest.jpg` / `half.jpg`. Final verification additionally caught and fixed an 8 px gap caused by a collapsing mobile margin and a motion-preference initialisation race. The final small copy/axis-label corrections were checked again afterwards.

## Contrast

Calculated with WCAG relative luminance, `(Llighter + 0.05) / (Ldarker + 0.05)`. Every visible SVG text element was enumerated at all three widths; no SVG label uses a faint secondary colour.

| Field | Text and small SVG labels | Ratio |
| --- | --- | --- |
| QIT blue | White `#FFFFFF` | **8.48:1** |
| Spectra green | White `#FFFFFF` | **8.10:1** |
| PPTX orange | White `#FFFFFF`; captions are HTML, no SVG text | **5.75:1** |
| Baton yellow | Navy `#101B3F` | **9.18:1** |
| Vortex navy | White `#FFFFFF` | **16.79:1** |

White buttons use the field colour for their text, giving the same ratios. Baton's button reverses its navy/yellow pair. The fitted curve and dashed legend use `#F2D66F` against green (**5.64:1**). The opening is **14.36:1**, and the closing navy on `#D9ECED` is **13.73:1**. Screenshot pixels are unaltered source evidence, not recoloured UI labels.

## Checks and performance

- `node ../../grade/qit/check-site.cjs`: **all checks passed**, unchanged. Covers five grounds, figure widths, real spectrum point count, text marks, local files, weight, keyboard focus, responsive layout and no-JavaScript/reduced-motion variants.
- `node anh/verify-second.cjs`: source-point equality, all static joins (maximum 2 px intentional overlap), all **21** keyboard links with visible focus, phone slide panning with arrow keys, no sideways page scrolling, no-JavaScript content, reduced-motion switching, half-scroll ink and no premature fragments, all-width SVG contrast, and local `file:` opening.
- Dependent demo tests: QIT opens through its actual link and loads built-in logs; Spectra opens through its actual link and exercises quartz inversion, film depth and FPA output. No browser script errors.
- Performance: headless Edge with `--disable-gpu`, animated scroll over the whole page, warmed local images/fonts, 30 warmup frames followed by **300 sampled frames per width**. Final results: **60.002 FPS at 1440**, **60.002 FPS at 820**, **60.003 FPS at 390**. P95 frame time **16.8 ms at all three widths**; **zero frames above 25 ms**. This measures the available machine, not a guarantee for every laptop. Raw results: `anh/second-verification.json`.

No framework, dependencies, remote requests, demo modifications or licence changes. Nothing was pushed.
