/* ═══════════════ CONFIG — every fact lives here ═══════════════
   To add a real photo of the couple, drop the file next to this
   page (or in assets/) and put its name in a slot below, e.g.
   now: "assets/couple-now.jpg". Empty slots show the paper card.
   To enable WhatsApp RSVP, fill rsvpWhatsApp, e.g. "+2010…".
   Song: الليلة by محمود العسيلي, streamed from the couple's own
   GitHub repo (Bodaxxt/wedding-invitation). Swap the URL for a
   local file name if you ever host the mp3 beside this page.     */
const CONFIG = {
  groom: "Amr", bride: "Mariam",
  groomAr: "عمرو", brideAr: "مريم",
  eventType: "Engagement / خطوبة",
  dateISO: "2027-02-02T19:00:00+02:00",
  dateDisplay: "02 . 02 . 2027", timeDisplay: "7:00 PM",
  fatihaDate: "25 . 10 . 2026",
  venue: "Green Plaza for Weddings and Parties",
  venueAddress: "Saqqara Tourist Road",
  venueAddressAr: "طريق سقارة السياحي",
  mapsUrl: "https://www.google.com/maps/search/Green%20Plaza%20for%20Weddings%20and%20Parties/@29.971099853515625,31.179283142089844,17z?hl=en",
  mapsEmbed: "https://www.google.com/maps?q=29.971099853515625,31.179283142089844&z=15&output=embed",
  rsvpWhatsApp: "",
  photos: {
    cardCorner: "assets/couple-proposal.png",  // small card tucked into the invitation corner
    amr: "",                                   // his page in "two little lives"
    mariam: "",                                // her page in "two little lives"
    now: "assets/couple-proposal.png",         // the tall arch in "and now"
    vinyl: "assets/couple-proposal.png",       // record centre label
    gallery: ["assets/couple-proposal.png"]
  },
  songs: [
    { file: "assets/el-leila.mp3",
      title: "El Leila", titleAr: "الليلة — محمود العسيلي" }
  ],
  guestNameParam: "to"
};
/* ══════════════════════════════════════════════════════════════ */
