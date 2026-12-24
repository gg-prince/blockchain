/*
 * Superchat catalog.
 * To add a superchat, copy one object, give it a unique "id", and save.
 * It appears in the chat picker and anywhere a post uses it.
 * No code changes needed. (Users can only sell superchats they own,
 * so a new superchat reaches the Marketplace through a post in posts.js.)
 *
 * Fields
 *   id           unique key, lowercase, no spaces (required)
 *   planet       the celestial body's name, shown above marketplace tiles
 *   animal       the animal avatar's name
 *   emoji        the animal avatar itself
 *   color        base color of the planet (hex)
 *   glow         highlight / glow color (hex)
 *   price        standard price, a plain number (no $ sign)
 *   ring         true draws a ring around the planet
 *   motion       how the animal moves: float | prowl | swim | fly | hop | glide
 *   description  one line shown on marketplace listings
 */
window.TEXTER_DATA = window.TEXTER_DATA || {};
window.TEXTER_DATA.superchats = [
  { "id": "sun",  "animal": "Lion",    "emoji": "🦁", "color": "#F6A93B", "glow": "#FFD98E", "price": 1100, "ring": false, "motion": "prowl", "description": "The brightest superchat there is." },
  { "id": "mercury",  "animal": "Cheetah", "emoji": "🐆", "color": "#B8AFA6", "glow": "#E8DFD3", "price": 1000, "ring": false, "motion": "prowl", "description": "Quickest orbit, quickest animal." },
  { "id": "venus",    "animal": "Peacock",    "emoji": "🦚", "color": "#E8C15A", "glow": "#FFEFB0", "price": 900,  "ring": false, "motion": "glide", "description": "Graceful mindbending feathers." },
  { "id": "earth",    "animal": "Dolphin", "emoji": "🐬", "color": "#4C8DFF", "glow": "#8FD6FF", "price": 800,  "ring": false, "motion": "swim",  "description": "Home waters." },
  { "id": "mars",     "animal": "Red fox",    "emoji": "🦊", "color": "#C1440E", "glow": "#FF8A5B", "price": 700,  "ring": false, "motion": "prowl", "description": "Jumps over the lazy dog." },
  { "id": "jupiter",  "animal": "Elephant",   "emoji": "🐘", "color": "#D9A066", "glow": "#F6D9A0", "price": 600,  "ring": false, "motion": "fly",   "description": "The powerful king of the jungle." },
  { "id": "saturn",   "animal": "Swan",     "emoji": "🦢", "color": "#E3D0A3", "glow": "#FFF3D0", "price": 500,  "ring": true,  "motion": "fly",   "description": "Beautifully glide through golden clouds." },
  { "id": "uranus",   "animal": "Penguin", "emoji": "🐧", "color": "#8FE0E0", "glow": "#C9FFFF", "price": 400,  "ring": false, "motion": "swim",  "description": "Sliding on icebergs all day long." },
  { "id": "neptune",  "animal": "Blue whale",   "emoji": "🐋", "color": "#3B5FE0", "glow": "#8FB0FF", "price": 300,  "ring": false, "motion": "swim",  "description": "Deep blue, far out." },
  { "id": "pluto",    "animal": "Dog",     "emoji": "🐕", "color": "#B79C8C", "glow": "#E8D3C4", "price": 200,  "ring": false, "motion": "hop",   "description": "Small, loyal, always welcome." },
  { "id": "moon", "animal": "Rabbit",  "emoji": "🐇", "color": "#C9CDD6", "glow": "#F2F4F8", "price": 100,  "ring": false, "motion": "hop",   "description": "A light hop across the night." }
];
