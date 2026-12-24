/*
 * Posts. Each post is one superchat owned by a user.
 * Only posts with "forSale": true are visible to others: they fill the
 * owner's profile shop and the Marketplace feed. Unlisted posts are
 * owned but private; the owner can list them from "Sell a superchat".
 *
 * Fields
 *   id           unique key
 *   ownerId      user id of the owner
 *   superchatId  id from superchats.js
 *   caption      post caption
 *   forSale      true lists it in the Marketplace
 *   price        asking price (plain number), or null to use the superchat's standard price
 *   likes        like count from other people
 *   likedByMe    true if you've liked it
 *   minutesAgo   when it was posted (1440 = one day)
 *   comments     [{ "id", "userId", "text", "minutesAgo" }]
 */
window.TEXTER_DATA = window.TEXTER_DATA || {};
window.TEXTER_DATA.posts = [
  {
    "id": "p_maya_1", "ownerId": "maya", "superchatId": "sun",
    "caption": "Finally got the Lion. Selling it to whoever loves it more than me.",
    "forSale": true, "price": 1250, "likes": 214, "likedByMe": true, "minutesAgo": 2880,
    "comments": [
      { "id": "c1", "userId": "priya", "text": "The glow on this one 😍", "minutesAgo": 2800 },
      { "id": "c2", "userId": "diego", "text": "Price is steep but fair", "minutesAgo": 2700 },
      { "id": "c3", "userId": "elena", "text": "Iconic.", "minutesAgo": 1500 }
    ]
  },
  {
    "id": "p_maya_2", "ownerId": "maya", "superchatId": "venus",
    "caption": "Swan season.",
    "forSale": false, "price": null, "likes": 98, "likedByMe": false, "minutesAgo": 7200,
    "comments": [
      { "id": "c4", "userId": "sam", "text": "So calm", "minutesAgo": 7000 }
    ]
  },
  {
    "id": "p_maya_3", "ownerId": "maya", "superchatId": "moon",
    "caption": "Spare Rabbit, anyone?",
    "forSale": true, "price": 120, "likes": 41, "likedByMe": false, "minutesAgo": 600,
    "comments": []
  },
  {
    "id": "p_diego_1", "ownerId": "diego", "superchatId": "mars",
    "caption": "Wolf of Mars. Mine was the first one on the block.",
    "forSale": true, "price": 700, "likes": 156, "likedByMe": false, "minutesAgo": 4320,
    "comments": [
      { "id": "c5", "userId": "maya", "text": "Mars first, as always", "minutesAgo": 4200 },
      { "id": "c6", "userId": "me", "text": "Tempting 👀", "minutesAgo": 4100 }
    ]
  },
  {
    "id": "p_diego_2", "ownerId": "diego", "superchatId": "jupiter",
    "caption": "Eagle over the great storm.",
    "forSale": true, "price": 650, "likes": 87, "likedByMe": true, "minutesAgo": 1440,
    "comments": [
      { "id": "c7", "userId": "sam", "text": "That wingspan", "minutesAgo": 1300 }
    ]
  },
  {
    "id": "p_diego_3", "ownerId": "diego", "superchatId": "earth",
    "caption": "Keeping this one. Sorry.",
    "forSale": false, "price": null, "likes": 63, "likedByMe": false, "minutesAgo": 10080,
    "comments": []
  },
  {
    "id": "p_priya_1", "ownerId": "priya", "superchatId": "saturn",
    "caption": "Ringed planet, wise owl. Letting it go to a good home.",
    "forSale": true, "price": 520, "likes": 302, "likedByMe": false, "minutesAgo": 900,
    "comments": [
      { "id": "c8", "userId": "elena", "text": "Those rings!", "minutesAgo": 850 },
      { "id": "c9", "userId": "maya", "text": "If I had the balance…", "minutesAgo": 800 }
    ]
  },
  {
    "id": "p_priya_2", "ownerId": "priya", "superchatId": "neptune",
    "caption": "Whale from the far side.",
    "forSale": true, "price": 300, "likes": 120, "likedByMe": false, "minutesAgo": 5760,
    "comments": []
  },
  {
    "id": "p_priya_3", "ownerId": "priya", "superchatId": "uranus",
    "caption": "Octopus doing octopus things.",
    "forSale": false, "price": null, "likes": 77, "likedByMe": true, "minutesAgo": 11520,
    "comments": [
      { "id": "c10", "userId": "diego", "text": "Why is it sideways 😂", "minutesAgo": 11000 }
    ]
  },
  {
    "id": "p_sam_1", "ownerId": "sam", "superchatId": "mercury",
    "caption": "Fastest superchat I own. Open to offers.",
    "forSale": true, "price": 980, "likes": 133, "likedByMe": false, "minutesAgo": 360,
    "comments": [
      { "id": "c11", "userId": "priya", "text": "Cheetah looks so smooth", "minutesAgo": 300 }
    ]
  },
  {
    "id": "p_sam_2", "ownerId": "sam", "superchatId": "pluto",
    "caption": "Good boy.",
    "forSale": false, "price": null, "likes": 58, "likedByMe": false, "minutesAgo": 8640,
    "comments": []
  },
  {
    "id": "p_elena_1", "ownerId": "elena", "superchatId": "moon",
    "caption": "Birthday Rabbits for everyone.",
    "forSale": true, "price": 100, "likes": 190, "likedByMe": true, "minutesAgo": 1380,
    "comments": [
      { "id": "c12", "userId": "me", "text": "Still smiling about mine!", "minutesAgo": 1300 }
    ]
  },
  {
    "id": "p_elena_2", "ownerId": "elena", "superchatId": "earth",
    "caption": "Dolphin, fresh from the ocean.",
    "forSale": true, "price": 820, "likes": 88, "likedByMe": false, "minutesAgo": 3000,
    "comments": []
  },
  {
    "id": "p_elena_3", "ownerId": "elena", "superchatId": "sun",
    "caption": "Not for sale. Just look at it.",
    "forSale": false, "price": null, "likes": 245, "likedByMe": false, "minutesAgo": 14400,
    "comments": [
      { "id": "c13", "userId": "maya", "text": "Twins!", "minutesAgo": 14000 }
    ]
  },
  {
    "id": "p_me_1", "ownerId": "me", "superchatId": "pluto",
    "caption": "My first superchat.",
    "forSale": true, "price": 220, "likes": 24, "likedByMe": false, "minutesAgo": 4000,
    "comments": [
      { "id": "c14", "userId": "sam", "text": "Welcome to the club", "minutesAgo": 3900 }
    ]
  },
  {
    "id": "p_me_2", "ownerId": "me", "superchatId": "venus",
    "caption": "",
    "forSale": false, "price": null, "likes": 12, "likedByMe": false, "minutesAgo": 2000,
    "comments": []
  }
];
