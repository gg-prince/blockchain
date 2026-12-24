/*
 * Starting chat history, keyed by the contact's user id.
 *
 * Message fields
 *   from         "me" or "them"
 *   minutesAgo   how long ago it was sent (turned into a real time on load)
 *   text         for text messages
 *   type         optional: "superchat" (then add "superchatId")
 */
window.TEXTER_DATA = window.TEXTER_DATA || {};
window.TEXTER_DATA.conversations = {
  "maya": [
    { "from": "them", "text": "Hey! Are we still on for Saturday?", "minutesAgo": 48 },
    { "from": "me",   "text": "Yes! I'll bring the snacks 🍿", "minutesAgo": 46 },
    { "from": "them", "text": "Perfect, see you at 6", "minutesAgo": 45 }
  ],
  "diego": [
    { "from": "them", "text": "Did you get a chance to look at the doc?", "minutesAgo": 130 },
    { "from": "me",   "text": "Not yet, on it after lunch", "minutesAgo": 125 }
  ],
  "priya": [
    { "from": "them", "text": "Loved the photos from the trip!", "minutesAgo": 200 },
    { "from": "me",   "text": "Thank you!! It was such a good time", "minutesAgo": 195 },
    { "from": "them", "text": "We need to plan the next one already", "minutesAgo": 190 }
  ],
  "sam": [
    { "from": "them", "text": "Quick one — are you free for a call later?", "minutesAgo": 20 }
  ],
  "elena": [
    { "from": "them", "text": "Happy birthday!! 🎉", "minutesAgo": 1400 },
    { "from": "them", "type": "superchat", "superchatId": "moon", "minutesAgo": 1399 },
    { "from": "me",   "text": "Thank you so much Elena!", "minutesAgo": 1395 }
  ]
};
