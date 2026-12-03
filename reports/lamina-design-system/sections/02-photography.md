# Photography and imagery

Three kinds of image, each with one job. The designs bring the colour; backgrounds stay quiet.

## 1. Product renders (main images)

- The selected design on that device's exact silhouette, generated from the line drawings and print files.
- Plain `bone` background (#ebe5d8), soft shadow under the device, no text, badges or watermarks. Google Shopping rejects main images with overlays.
- Square 2048 × 2048 px, device filling 70–80% of the frame, back view first, then a three-quarter view.
- One render per design per device, so each variant has its own image.

## 2. Real photographs (proof)

- **In hand, for scale.** A real hand holding the device, natural light, at the same angle for every device in a class.
- **Macro texture.** Matte and gloss side by side, raking light so the finish is obvious.
- **Edge close-up.** What Back + sides actually covers at the rails and camera.
- **Install.** Three stills (align, press, heat) plus a 30–60 second vertical video per device family.
- Shot on a neutral grey or bone surface. No props that compete with the design.

## 3. Print room (story and press)

- Documentary shots of the West London print room: the printer, the laminator, the cutter tracing the magenta cut line, hands peeling the liner.
- Used on About, design stories, press kits and social. Real people, real mess. No stock photography, ever.

## Crop marks and dimension rules (added by the theme)

- The theme draws crop marks around every product image and specimen plate, and rules the device's real width under the main image. Never bake marks, rules or text into the image files: Google Shopping and AI feeds need clean images.

## Fit diagrams

- The existing line drawings stay, redrawn as the signature fit diagram: device outline in `blueprint`, the cut path as a dashed `cut` line, every cut-out labelled in millimetres in the `spec` text style.
- Shown on product pages, the Find your model guide and the pack insert. Never as a product card or feed image.

## Design artwork

- Each design is also shown flat, as a square "specimen plate" on its design page: the artwork, its name in Fraunces, and a one-line origin note.

## File rules

- WebP or AVIF from Shopify's CDN with `srcset`. The main product image is never lazy-loaded.
- Alt text names the device, design and view: "iPhone 17 Pro skin in Lichen, matte finish, back view".
- File names follow the same pattern: `iphone-17-pro-skin-lichen-matte-back.jpg`.
