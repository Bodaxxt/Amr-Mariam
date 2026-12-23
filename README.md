# Amr & Mariam — The Memory Book

Engagement invitation: 2 February 2027, 7:00 PM, Green Plaza for Weddings and
Parties (Saqqara Tourist Road). Fatiha milestone: 25 October 2026.

## Project structure

```
index.html          the invitation (readable even with JavaScript off)
css/fonts.css       @font-face rules for the self-hosted fonts
css/style.css       layout, then a MOTION section at the bottom
js/config.js        CONFIG — every fact, photo slot, song and link
js/roses.js         falling rose petals + the envelope burst
js/main.js          envelope, reveals, thread, calendar, countdown,
                    music, page stack, RSVP
assets/fonts/       real .woff2 files, loaded only when a scene needs them
screenshots/        fresh screenshots, taken after the motion pass
motion-proof.mp4    a real recording: tap → opening → full scroll
```

There are no libraries on purpose. The previous version was one 1.4 MB file
with 1.19 MB of base64 fonts plus GSAP, ScrollTrigger and Lenis pasted in, and
that's exactly why it felt bad: the phone parsed every font subset before
painting, a fixed `mix-blend-mode` paper grain forced a full-screen repaint on
every scroll frame, scenes faded in over 1.15 seconds starting at 88% of the
viewport (so the invitation was permanently half-transparent while scrolling),
and only the 96px wax seal accepted the opening tap. Now the scroll is native,
one IntersectionObserver starts short CSS transitions before a scene reaches
the screen, the envelope opens on any tap and frees the scroll immediately,
and a small guard in `index.html` drops the envelope entirely if `main.js`
never loads.

## How to use it

**For guests: publish it, don't send the zip.** GitHub Pages is enough — make a
repo, upload this folder's contents (keep `index.html` at the top), then
Settings → Pages → Deploy from branch → `main`, root. The link you get is the
one to send on WhatsApp. Personalise it per guest with `?to=`, e.g.
`.../?to=Ahmed+%26+Family`, and their name appears on the envelope.

**Opening it yourself:** double-clicking `index.html` after unzipping works,
fonts and all, because nothing comes from a CDN. Two limits remain with
`file://`: the Google map embed needs internet (it loads on tap, with a paper
card behind it), and `?to=` links are clumsy to type by hand. A local server
(`python3 -m http.server`) behaves exactly like GitHub Pages if you want to
test the real thing.

## The three things still missing

1. **The song — الليلة by محمود العسيلي.** It streams from the couple's own
   GitHub repo (`Bodaxxt/wedding-invitation`, `wedding_song.mp3`), verified
   present there. To host it yourself instead, put the mp3 next to
   `index.html` and change the one URL in `js/config.js`. Music only ever
   starts from the guest's tap, which is what browsers require.
2. **The RSVP number.** Fill `rsvpWhatsApp` in `js/config.js`, e.g.
   `"+2010…"`. The form then opens WhatsApp with the reply already written;
   while it's empty, guests get a copy/share button.
3. **A real photo of the couple.** Drop the file in `assets/` and put its path
   in `CONFIG.photos` (`now` is the tall arch, `gallery` is the page stack,
   `vinyl` is the record label). Empty slots keep the printed paper cards, so
   nothing breaks either way.

## The redesign (beige / rose / brown, red roses)

Same content and structure, new identity: warm beige paper, brown ink,
dusty rose, and red roses as the only saturated colour. The envelope was
rebuilt as a real one — pointed flap on a true hinge with a rose-patterned
liner inside, side and bottom folds with seams, a red wax seal stamped
with a rose, the couple's names in script on the flap, the guest's name
hand-written under the seal, and a small bouquet tucked at the corner.
Butterflies are gone; rose petals drift down the margins and burst out of
the envelope when it opens. Fonts: Great Vibes for the names, Amiri for
the Arabic display lines, Cormorant Garamond / Marcellus / IBM Plex Sans
Arabic as before — all self-hosted woff2 files, no CDN.

## What was checked

Real Chromium, mobile viewport, `file://` and a local server, with the CPU
throttled 6× to stand in for a mid-range Android: tap on the envelope body
(not the seal), sixteen touch swipes to the ending, frame times during the
opening and the scroll, a check after every swipe that nothing on screen was
still half-faded, the stack, RSVP, calendar ring, thread, countdown and
directions link, plus JavaScript disabled entirely. Not checked: a physical
phone, the live Google embed (this network blocks it), and playback of the
song inside this sandbox (its network blocks the GitHub raw URL;
the file itself was verified present in the repo by direct request).
