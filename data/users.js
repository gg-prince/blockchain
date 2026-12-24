/*
 * Users. The one whose "id" matches config.currentUserId is you.
 *
 * Fields
 *   id            unique key (used in links, posts and chats)
 *   name          display name
 *   handle        username without the @
 *   color         avatar color when there's no photo (hex)
 *   avatar        null, or an image path / data URL
 *   bio           short profile bio
 *   status        "online" or any text, e.g. "last seen 2h ago"
 *   wallet        balance used to buy superchats (plain number)
 *   followers     how many people follow them (shown as "connects")
 *   following     how many people they follow (shown as "connected")
 *   followedByMe  true if you follow this user ("Connected" on their profile)
 *   followsMe     true if this user follows you
 *   friends       their friends outside this demo: people they follow who follow
 *                 them back (you are added on top when you both follow each other).
 *                 Shown as "connections"
 *   replies       canned replies used to simulate chat responses
 */
window.TEXTER_DATA = window.TEXTER_DATA || {};
window.TEXTER_DATA.users = [
  {
    "id": "me",
    "name": "Your Name",
    "handle": "yourname",
    "color": "#3b4c7a",
    "avatar": null,
    "bio": "Add a short bio with Edit profile.",
    "status": "online",
    "wallet": 5000,
    "followers": 3,
    "following": 3,
    "followedByMe": false,
    "followsMe": false,
    "friends": 0,
    "replies": []
  },
  {
    "id": "maya",
    "name": "Maya Chen",
    "handle": "maya.chen",
    "color": "#e76f51",
    "avatar": null,
    "bio": "Collecting the solar system one animal at a time.",
    "status": "online",
    "wallet": 3200,
    "followers": 1284,
    "following": 312,
    "followedByMe": true,
    "followsMe": true,
    "friends": 187,
    "replies": [
      "Sounds good to me!",
      "Haha true, can't argue with that",
      "Wait really? Tell me more",
      "Omg yes 😄",
      "I was just thinking about that actually",
      "No way, that's wild"
    ]
  },
  {
    "id": "diego",
    "name": "Diego Ramirez",
    "handle": "diego.r",
    "color": "#457b9d",
    "avatar": null,
    "bio": "Night owl. Mars first.",
    "status": "online",
    "wallet": 2100,
    "followers": 842,
    "following": 190,
    "followedByMe": true,
    "followsMe": true,
    "friends": 96,
    "replies": [
      "Cool, no rush",
      "Let me know when you have a sec",
      "Makes sense, thanks for the update",
      "I'll follow up tomorrow then",
      "Got it 👍",
      "Appreciate it, talk soon"
    ]
  },
  {
    "id": "priya",
    "name": "Priya Nair",
    "handle": "priya.nair",
    "color": "#8e44ad",
    "avatar": null,
    "bio": "Ringed planets only. Mostly.",
    "status": "last seen 2h ago",
    "wallet": 4100,
    "followers": 2310,
    "following": 401,
    "followedByMe": false,
    "followsMe": true,
    "friends": 233,
    "replies": [
      "Agreed, let's start planning",
      "Haha I was thinking the same thing",
      "That would be amazing",
      "Definitely, count me in",
      "Ok now I'm excited",
      "Yes please, when works for you?"
    ]
  },
  {
    "id": "sam",
    "name": "Sam O'Connor",
    "handle": "sam.oconnor",
    "color": "#2a9d8f",
    "avatar": null,
    "bio": "Quick calls, fast cheetahs.",
    "status": "online",
    "wallet": 1500,
    "followers": 530,
    "following": 288,
    "followedByMe": true,
    "followsMe": false,
    "friends": 142,
    "replies": [
      "Sure, what time works?",
      "Yep, free after 3",
      "I can do a quick 15 min",
      "Works for me, send an invite",
      "Let's do it",
      "I'm around most of the afternoon"
    ]
  },
  {
    "id": "elena",
    "name": "Elena Popescu",
    "handle": "elena.p",
    "color": "#e9a23b",
    "avatar": null,
    "bio": "Birthdays, moons and good news.",
    "status": "online",
    "wallet": 2700,
    "followers": 976,
    "following": 350,
    "followedByMe": false,
    "followsMe": false,
    "friends": 211,
    "replies": [
      "Of course! Hope it was a good one",
      "Anytime! 🎂",
      "Ha, no problem at all",
      "That's great to hear",
      "Aw, that made my day",
      "You deserve it!"
    ]
  }
];
