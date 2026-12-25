# Ongoing 🚧🚧🚧

A messaging app with Superchats, profiles and a Marketplace.
No build step and no server: double-click `index.html` (the Marketplace) to open it.

## Pages

| File | What it is | Useful links |
|---|---|---|
| `index.html` | **Marketplace** (home): an Instagram-style feed of every superchat for sale, from everyone | `?q=moon` searches, `?sort=price-low` sorts, `?post=p_maya_1` opens a post |
| `messages.html` | Contacts and chats | `messages.html?chat=maya` opens a chat |
| `profile.html` | A profile is a shop: it shows what that person has listed | `profile.html?user=maya`, `&post=p_maya_1` opens a post. No `user` shows your own profile |

How you get around:
- **Top bar** (Marketplace and profile pages): logo → Marketplace, **Messages** → chats, **Connect** → drop-down of account links, **Profile value** → your holdings, and your avatar → your profile.
- **Connect** lists Signup, New password, Your secret phrases, Activate your account, Choose your username, Connect with Bitfriendly account and Restore your account. They are placeholders: each shows an "isn't available yet" message.
- **Profile value** shows how many superchats you own, their liquidity value (asking price for listed ones, standard price for the rest), inscription value (placeholder), Receive and Send (placeholders) and **History**, your recent purchases and sales.
- **Share** (paper-plane under any post) opens a searchable list of the people you chat with. Sending puts a post card in that chat; the card opens the post.
- Chat → click a contact's avatar, or the name at the top of an open chat, to see their profile.
- **Sell a superchat** (on your profile) lists one of the superchats you already own. There is no catalog to sell from: buy one first.

## Folder structure

```
texter/
├── index.html, messages.html, profile.html
├── data/                 ← content lives here. Edit these, not the code.
│   ├── config.js         app settings
│   ├── superchats.js     the superchat catalog
│   ├── users.js          you + contacts
│   ├── conversations.js  starting chat history
│   └── posts.js          profile posts and marketplace listings
├── js/
│   ├── core/             shared by every page
│   │   ├── ui.js         formatting, avatars, modal, toast, top bar + drop-downs
│   │   ├── superchat.js  Superchat class + catalog
│   │   ├── store.js      loads data, saves changes, buy/sell/like/comment logic
│   │   ├── fx.js         summon animation (sparks, rising animal, plaque)
│   │   ├── commerce.js   buy, list, sell, edit profile
│   │   └── posts.js      the post card, share list and post dialog (used by Marketplace + profile)
│   └── pages/            one script per page
│       ├── chat.js
│       ├── profile.js
│       └── marketplace.js
└── css/
    ├── base.css          tokens, buttons, avatars, top bar, toast
    ├── components.css    modal, forms, night sky, ledger, choice grid
    ├── superchat.css     the 3-D animal avatar and its motions
    ├── fx.css            summon animation
    ├── post.css          post card, post dialog, share list
    ├── chat.css, profile.css, marketplace.css
```

## Why the data files are `.js`, not `.json`

Browsers block loading `.json` files from a page opened by double-click.
So each data file assigns plain JSON to a global, like this:

```js
window.TEXTER_DATA.superchats = [ { "id": "sun", ... } ];
```

Everything between the outer brackets is valid JSON. If you later serve
the app from a web server, you can move it into a `.json` file unchanged.

## Adding a superchat

Open `data/superchats.js`, copy a line, change the values, save, reload.
It appears in the chat picker and wherever a post uses it. To put one in the Marketplace, add a post for it in `data/posts.js` with `"forSale": true`.

```json
{ "id": "comet", "planet": "Halley's Comet", "animal": "Fox", "emoji": "🦊",
  "color": "#7fb3ff", "glow": "#e0f0ff", "price": 1500, "ring": false,
  "motion": "prowl", "description": "Comes round every 76 years." }
```

| Field | Meaning |
|---|---|
| `id` | Unique key, lowercase, no spaces. Posts and chats refer to it |
| `planet` | Shown above Marketplace tiles and under the animal |
| `animal`, `emoji` | The animal avatar and its name |
| `color`, `glow` | Planet colour and highlight/glow colour (hex) |
| `price` | Standard price, a plain number |
| `ring` | `true` draws a 3-D ring around the planet |
| `motion` | `float`, `prowl`, `swim`, `fly`, `hop` or `glide` |
| `description` | One line on the Marketplace listing |

An unknown `motion` falls back to `float`, with a warning in the browser console.

## Adding a user, post or conversation

- **User**: add an object to `data/users.js` (fields are listed at the top of the file). They appear in the contact list automatically.
- **Connections**: a profile shows three numbers. **Connections** are friends, meaning people they follow who follow them back. **Connects** are people who follow them and **connected** are people they follow. Set `followsMe` and `friends` on a user in `data/users.js` to change these. The **Connect** / **Connected** button on a profile updates the numbers live.
- **Post**: add an object to `data/posts.js` with a unique `id`, the owner's user id and a superchat id. Set `"forSale": true` and a `price` to show it in the owner's shop and the Marketplace. `"price": null` uses the superchat's standard price. Posts that aren't for sale are owned but not shown publicly.
- **Conversation**: add an entry to `data/conversations.js` keyed by the contact's user id.

Posts that point at a missing user or superchat are hidden and reported in the console.

## Settings (`data/config.js`)

| Setting | Meaning |
|---|---|
| `currentUserId` | Which user in `users.js` is you |
| `currency`, `locale` | Money formatting, e.g. `"EUR"`, `"fr-FR"` |
| `buyUnlistedPosts` | `true`: every post has a Buy button, and unlisted posts sell at the standard price. `false`: only listed posts can be bought; the rest show "Not for sale" |
| `maxPrice` | Highest price someone can set |
| `avatarColors` | Colour choices in Edit profile |
| `storageKey` | Where changes are saved in the browser. Change it to start everyone fresh |

## How saving works

Changes you make in the app (profile edits, likes, comments, purchases,
listings, chat messages, wallet) are saved in the browser's `localStorage`
and shared between the pages.

On every load the app combines the data files with your saved changes, matched by `id`:
- **New** items you add to the data files show up straight away.
- **Existing** items you edit in the data files keep their saved version.
  To see your file edits, use **Reset demo data** (bottom of Edit profile), or run
  `Texter.Store.reset()` in the browser console.

Notes:
- Photos sent in chat larger than about 300 KB aren't kept after a reload, to stay within the browser's storage limit.
- Chrome, Edge and Firefox save changes for pages opened from disk. If a browser blocks it, the app says so and keeps working, but changes reset on reload.
- Sending a superchat in chat does not take money from your wallet (same as before). Buying one in the Marketplace or from a profile does, and it appears under Profile value → History.
- A superchat you buy joins the ones you own but isn't shown publicly until you list it from **Sell a superchat**.
- Fonts load from Google Fonts. Offline, the pages fall back to system fonts.
# blockchain
