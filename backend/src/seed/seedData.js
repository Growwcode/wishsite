import bcrypt from "bcryptjs";
import { LoveNote } from "../models/LoveNote.js";
import { Template } from "../models/Template.js";
import { User } from "../models/User.js";

const INITIAL_TEMPLATES = [
  {
    slug: "make-a-wish",
    title: "Make a Wish",
    occasion: "Birthday",
    tagline: "Interactive cake candles, confetti & birthday wishes.",
    description:
      "A playful birthday micro-site with virtual candles they can blow out, polaroid memories, and a heartfelt letter.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 8,
    gamesCount: 7,
    themeColor: "#FFF3D6",
    accentColor: "#E06D2D",
    previewStyle: "birthday",
    defaultContent: {
      recipientName: "Maya",
      senderName: "Rohan",
      headline: "Make a wish, Maya. 27 today!",
      letterBody:
        "Another year around the sun and somehow you still make every ordinary Tuesday feel like a celebration. Here's to late-night chai, terrible playlists, and all the little moments we haven't had yet.",
      songTitle: "Birthday Acoustic — Warm Chime",
      interactiveGameType: "candles",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80",
          caption: "Confetti & chaos",
        },
        {
          url: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80",
          caption: "Midnight cake run",
        },
      ],
      memoryCards: [
        { title: "27 candles", caption: "Tap every flame to make your wish come true." },
        { title: "Your superpower", caption: "Making everyone in the room feel seen." },
      ],
    },
  },
  {
    slug: "paper-hearts",
    title: "Paper Hearts",
    occasion: "Anniversary",
    tagline: "Scrapbook photos, milestone countdown & folded notes.",
    description:
      "Celebrate your years together with a tactile paper scrapbook, shared memories, and hidden reasons you adore them.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 9,
    gamesCount: 5,
    themeColor: "#FFE8EE",
    accentColor: "#D63B60",
    previewStyle: "scrapbook",
    defaultContent: {
      recipientName: "Aditi",
      senderName: "Kabir",
      headline: "Three years, still us.",
      letterBody:
        "You steal my hoodie and call it ours. You text 'reached?' every single time. Three years later, you're still my favourite person to come home to.",
      songTitle: "Lonavala Rain — Lo-fi Piano",
      interactiveGameType: "hearts",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=800&q=80",
          caption: "Lonavala rain",
        },
        {
          url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80",
          caption: "Us, honestly",
        },
      ],
      memoryCards: [
        { title: "Hoodie thief", caption: "Still haven't gotten my grey sweatshirt back." },
        { title: "Texting 'reached?'", caption: "My favourite kind of care." },
      ],
    },
  },
  {
    slug: "midnight-notes",
    title: "Midnight Notes",
    occasion: "Love letter",
    tagline: "2:07 AM chat bubbles, voice-style notes & sweet confessions.",
    description:
      "For the thoughts that only arrive late at night—turn a 2 AM confession into an unforgettable little page.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 8,
    gamesCount: 7,
    themeColor: "#ECE9FF",
    accentColor: "#5B4CE2",
    previewStyle: "chat",
    defaultContent: {
      recipientName: "Meher",
      senderName: "Arjun",
      headline: "Couldn't sleep, so I wrote you some stuff.",
      letterBody:
        "I miss the way you hum when you cook, and how you say my name when you're half asleep. Just wanted you to wake up to something made only for you.",
      songTitle: "2:07 AM — Soft Synth",
      interactiveGameType: "reasons",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80",
          caption: "Late night walks",
        },
      ],
      memoryCards: [
        { title: "2:07 AM", caption: "Can't sleep either?" },
        { title: "Favourite sound", caption: "You humming in the kitchen." },
      ],
    },
  },
  {
    slug: "patch-notes",
    title: "Patch Notes",
    occasion: "Friendship Day",
    tagline: "Changelog-style tribute, screenshots & release cake.",
    description:
      "A witty software-release themed tribute for your bestie—complete with bug fixes, inside jokes, and QA screenshots.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 7,
    gamesCount: 5,
    themeColor: "#E4F5EC",
    accentColor: "#1F8A5B",
    previewStyle: "patchnotes",
    defaultContent: {
      recipientName: "Riya",
      senderName: "Dev",
      headline: "System update: Friendship v4.0",
      letterBody:
        "Fixed an issue where we went three days without sending unhinged reels. Added unlimited iced coffee runs and emergency venting support.",
      songTitle: "Release Cake — Indie Loop",
      interactiveGameType: "reasons",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80",
          caption: "QA from this year",
        },
      ],
      memoryCards: [
        { title: "v4.0 Changelog", caption: "Zero tolerance for bad vibes. 100% uptime." },
        { title: "Known bug", caption: "Still laughing at the exact same 2022 joke." },
      ],
    },
  },
  {
    slug: "partner-in-crime",
    title: "Partner in Crime",
    occasion: "Best Friends Day",
    tagline: "Polaroid evidence board, alibis & chaotic memories.",
    description:
      "If asked, we weren't there. Collect your favourite chaotic photos and inside jokes on a playful evidence board.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 6,
    gamesCount: 5,
    themeColor: "#FFF5DB",
    accentColor: "#C57B14",
    previewStyle: "polaroid",
    defaultContent: {
      recipientName: "Zoya",
      senderName: "Neha",
      headline: "If asked, we weren't there.",
      letterBody:
        "Thank you for always answering the phone on the second ring, hyping me up before bad decisions, and keeping every single secret.",
      songTitle: "Park Day — Upbeat Guitar",
      interactiveGameType: "hearts",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80",
          caption: "Exhibit A: Park day",
        },
      ],
      memoryCards: [
        { title: "Alibi #1", caption: "We were definitely studying that night." },
        { title: "Ride or die", caption: "Always one call away." },
      ],
    },
  },
  {
    slug: "white-flag",
    title: "White Flag",
    occasion: "Apology",
    tagline: "Sincere letter, olive branch & forgiveness meter.",
    description:
      "When a plain text isn't enough—own up honestly, say what you mean, and give them space to tap when they're ready.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 7,
    gamesCount: 6,
    themeColor: "#EAF2FF",
    accentColor: "#3366CC",
    previewStyle: "apology",
    defaultContent: {
      recipientName: "Ananya",
      senderName: "Siddharth",
      headline: "I'm waving the white flag.",
      letterBody:
        "Jokes aside. I was wrong, and I made you feel like you didn't matter. You always do. I'm truly sorry, and I want to do better.",
      songTitle: "Peace Offering — Gentle Piano",
      interactiveGameType: "apology",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80",
          caption: "Your smile matters most",
        },
      ],
      memoryCards: [
        { title: "No excuses", caption: "I messed up and I'm owning it completely." },
        { title: "Ice cream truce?", caption: "Waiting whenever you're ready to talk." },
      ],
    },
  },
  {
    slug: "soft-launch",
    title: "Soft Launch",
    occasion: "Boyfriend's Day",
    tagline: "Cute quirks, green flags & a nap-mode tribute.",
    description:
      "Celebrate the guy who remembers the tiny details, makes the plan, and actually follows through.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 6,
    gamesCount: 5,
    themeColor: "#EFECE6",
    accentColor: "#3A5A40",
    previewStyle: "softlaunch",
    defaultContent: {
      recipientName: "Kabir",
      senderName: "Tara",
      headline: "Officially soft-launching you.",
      letterBody:
        "He remembers the tiny stuff. Annoying, actually. Makes a plan and then actually does it. Thanks for being the calmest part of my week.",
      songTitle: "Sunday Drive — Warm Tape",
      interactiveGameType: "hearts",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
          caption: "Nap mode & sunsets",
        },
      ],
      memoryCards: [
        { title: "Green flag #1", caption: "Remembers my coffee order without asking." },
        { title: "Green flag #2", caption: "Never leaves me guessing." },
      ],
    },
  },
  {
    slug: "top-fan",
    title: "Top Fan",
    occasion: "Girlfriend's Day",
    tagline: "Fan cam gallery, hype notes & favourite moments.",
    description:
      "From her #1 fan—collect your favourite photos of her and tell her why she steals the spotlight every single time.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 6,
    gamesCount: 5,
    themeColor: "#FFE6F2",
    accentColor: "#C82978",
    previewStyle: "fancam",
    defaultContent: {
      recipientName: "Sana",
      senderName: "Vikram",
      headline: "From your #1 fan.",
      letterBody:
        "Every photo of you in my camera roll feels like my favourite movie still. Here's your own little fan page because you deserve the hype.",
      songTitle: "Spotlight — Dreamy Keys",
      interactiveGameType: "hearts",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
          caption: "That wedding look",
        },
      ],
      memoryCards: [
        { title: "Fan cam", caption: "My favourite pics of you, all in one place." },
        { title: "VIP access", caption: "Forever cheering loudest for you." },
      ],
    },
  },
  {
    slug: "little-sorry",
    title: "Little Sorry",
    occasion: "Apology",
    tagline: "A gentle, honest note when words over text fall short.",
    description:
      "Soft stationery, a calm soundtrack, and a sincere apology with zero ego.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 6,
    gamesCount: 4,
    themeColor: "#EAF2FF",
    accentColor: "#2563EB",
    previewStyle: "apology",
    defaultContent: {
      recipientName: "Ira",
      senderName: "Neel",
      headline: "Can we rewind yesterday?",
      letterBody:
        "I hate that I made you upset. You deserve patience and care, always. Whenever you're ready, I'm right here listening.",
      songTitle: "Rainy Window — Soft Keys",
      interactiveGameType: "apology",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80",
          caption: "Better days ahead",
        },
      ],
      memoryCards: [
        { title: "What I realized", caption: "Being right never matters more than us." },
        { title: "Coffee on me", caption: "Your usual order, anytime." },
      ],
    },
  },
  {
    slug: "miles-apart",
    title: "Miles Apart",
    occasion: "Long Distance",
    tagline: "Two timezones, one countdown, and late-night voice notes.",
    description:
      "Made for couples and best friends living in different cities—count down to your next reunion.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 8,
    gamesCount: 6,
    themeColor: "#ECE9FF",
    accentColor: "#6D28D9",
    previewStyle: "chat",
    defaultContent: {
      recipientName: "Tara",
      senderName: "Karan",
      headline: "700 km can't touch this.",
      letterBody:
        "Different pin codes, same playlist. Counting every sleep until I see you at arrivals.",
      songTitle: "Red-Eye Flight — Lo-fi",
      interactiveGameType: "hearts",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
          caption: "Our next trip",
        },
      ],
      memoryCards: [
        { title: "Timezone math", caption: "Always checking your clock before mine." },
        { title: "Next hug", caption: "Already overdue." },
      ],
    },
  },
  {
    slug: "thank-you-always",
    title: "Thank You Always",
    occasion: "Thank You",
    tagline: "For parents, mentors, or the friend who showed up.",
    description:
      "Turn quiet gratitude into a keepsake page they can open whenever they need a smile.",
    price: 99,
    isNewTemplate: false,
    isActive: true,
    pagesCount: 6,
    gamesCount: 4,
    themeColor: "#E4F5EC",
    accentColor: "#15803D",
    previewStyle: "softlaunch",
    defaultContent: {
      recipientName: "Maa",
      senderName: "Ankit",
      headline: "You made everything possible.",
      letterBody:
        "I don't say it enough, so I built you a tiny corner of the internet just to say thank you for every sacrifice and every warm meal.",
      songTitle: "Home — Acoustic",
      interactiveGameType: "reasons",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80",
          caption: "Always grateful",
        },
      ],
      memoryCards: [
        { title: "Thank you #1", caption: "For never giving up on me." },
        { title: "Thank you #2", caption: "For always believing first." },
      ],
    },
  },
  {
    slug: "golden-year",
    title: "Golden Year",
    occasion: "Birthday",
    tagline: "Polaroid memories, birthday wishes & interactive candles.",
    description:
      "A warm golden birthday edition filled with inside jokes and a wish waiting to be blown out.",
    price: 99,
    isNewTemplate: false,
    isActive: true,
    pagesCount: 8,
    gamesCount: 6,
    themeColor: "#FFF5DB",
    accentColor: "#D97706",
    previewStyle: "birthday",
    defaultContent: {
      recipientName: "Nisha",
      senderName: "Riya",
      headline: "Here's to your golden year!",
      letterBody:
        "May this year bring loud laughs, spontaneous trips, and zero Monday blues. Blow out the candles and make it count.",
      songTitle: "Golden Hour — Chimes",
      interactiveGameType: "candles",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80",
          caption: "Birthday energy",
        },
      ],
      memoryCards: [
        { title: "Wish #1", caption: "More sunsets and slow mornings." },
        { title: "Wish #2", caption: "Always staying this iconic." },
      ],
    },
  },
  {
    slug: "wish-jar",
    title: "Wish Jar",
    occasion: "Birthday",
    tagline: "A glowing glass jar filled with folded paper wishes & stars.",
    description:
      "Every tap pulls out a folded paper wish, a favourite memory, and a birthday blessing.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 7,
    gamesCount: 5,
    themeColor: "#F2F8F1",
    accentColor: "#2E7D32",
    previewStyle: "birthday",
    defaultContent: {
      recipientName: "Aanya",
      senderName: "Ira",
      headline: "365 wishes, folded for you.",
      letterBody:
        "I collected all the little wishes I have for your year ahead—peaceful mornings, belly laughs, and everything your heart quietly hopes for.",
      songTitle: "Starlight Jar — Music Box",
      interactiveGameType: "reasons",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80",
          caption: "Sparklers & wishes",
        },
      ],
      memoryCards: [
        { title: "Wish #01", caption: "May your coffee always be the right temperature." },
        { title: "Wish #02", caption: "May every flight have an empty middle seat." },
      ],
    },
  },
  {
    slug: "our-timeline",
    title: "Our Timeline",
    occasion: "Anniversary",
    tagline: "From first coffee to year three—a milestone storybook.",
    description:
      "Trace your favourite dates, cities, and tiny moments along a clean editorial timeline.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 9,
    gamesCount: 6,
    themeColor: "#FDF2F4",
    accentColor: "#BE123C",
    previewStyle: "scrapbook",
    defaultContent: {
      recipientName: "Meera",
      senderName: "Vivaan",
      headline: "Every chapter with you.",
      letterBody:
        "Looking back at where we started makes me fall for you all over again. Here's our story, one milestone at a time.",
      songTitle: "First Date — Warm Guitar",
      interactiveGameType: "hearts",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80",
          caption: "Chapter one",
        },
      ],
      memoryCards: [
        { title: "Oct 14", caption: "The coffee that turned into a 4-hour walk." },
        { title: "Year 3", caption: "Still laughing at the exact same jokes." },
      ],
    },
  },
  {
    slug: "vinyl-memories",
    title: "Vinyl Side B",
    occasion: "Anniversary",
    tagline: "Retro record sleeve, liner notes & soundtrack of us.",
    description:
      "Inspired by classic LP sleeves—with tracklists of your trips, spinning vinyl visuals, and liner notes.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 8,
    gamesCount: 5,
    themeColor: "#F5F2EB",
    accentColor: "#B45309",
    previewStyle: "softlaunch",
    defaultContent: {
      recipientName: "Sia",
      senderName: "Arav",
      headline: "Side B · The Soundtrack of Us",
      letterBody:
        "Every song we've played on road trips lives on this record. Drop the needle and flip through our liner notes.",
      songTitle: "Side B — Lo-fi Vinyl Crackle",
      interactiveGameType: "hearts",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=800&q=80",
          caption: "Track 01: Late drive",
        },
      ],
      memoryCards: [
        { title: "Track 01", caption: "Singing terribly on the highway." },
        { title: "Track 02", caption: "Dancing in the living room." },
      ],
    },
  },
  {
    slug: "secret-envelope",
    title: "Sealed Postcard",
    occasion: "Love letter",
    tagline: "Vintage airmail stamps, postmarks & wax-sealed confession.",
    description:
      "Send an heirloom airmail postcard straight to their phone—complete with postage stamps and handwritten lines.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 7,
    gamesCount: 5,
    themeColor: "#FDF6EC",
    accentColor: "#B91C1C",
    previewStyle: "apology",
    defaultContent: {
      recipientName: "Noor",
      senderName: "Zayd",
      headline: "Special delivery for Noor.",
      letterBody:
        "If I could fold every quiet thought I have about you into paper, my desk would be overflowing. Consider this my favourite postcard.",
      songTitle: "Airmail — Soft Piano",
      interactiveGameType: "hearts",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80",
          caption: "Wish you were here",
        },
      ],
      memoryCards: [
        { title: "Postmark", caption: "Sent with zero chill and all my heart." },
      ],
    },
  },
  {
    slug: "sunflower-note",
    title: "Pocket Sunshine",
    occasion: "Love letter",
    tagline: "Bright sunlit stationery & warm morning affirmations.",
    description:
      "A joyful, sunlit page built to brighten their morning commute or rough week.",
    price: 99,
    isNewTemplate: false,
    isActive: true,
    pagesCount: 6,
    gamesCount: 4,
    themeColor: "#FEF9C3",
    accentColor: "#CA8A04",
    previewStyle: "birthday",
    defaultContent: {
      recipientName: "Diya",
      senderName: "Rishabh",
      headline: "A little sunshine in your pocket.",
      letterBody:
        "Just a reminder on an ordinary day: you make mornings softer, rooms brighter, and my life infinitely better.",
      songTitle: "Morning Sun — Acoustic",
      interactiveGameType: "hearts",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80",
          caption: "Golden hour smile",
        },
      ],
      memoryCards: [
        { title: "Bright spot", caption: "Your laugh fixes any bad day." },
      ],
    },
  },
  {
    slug: "receipt-of-us",
    title: "Friendship Receipt",
    occasion: "Friendship Day",
    tagline: "Itemized thermal receipt of inside jokes & 2 AM rants.",
    description:
      "A witty store-receipt tribute tallying years of loyalty, iced coffee runs, and chaotic voice notes.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 7,
    gamesCount: 5,
    themeColor: "#F3F4F6",
    accentColor: "#111827",
    previewStyle: "patchnotes",
    defaultContent: {
      recipientName: "Tanvi",
      senderName: "Kriti",
      headline: "RECEIPT #042 · NO REFUNDS",
      letterBody:
        "Thank you for 1,400 hours of unsolicited life advice, emergency snack deliveries, and never letting me text my ex.",
      songTitle: "Checkout Beat — Indie",
      interactiveGameType: "reasons",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80",
          caption: "Proof of purchase",
        },
      ],
      memoryCards: [
        { title: "2 AM Rants", caption: "Subtotal: ₹0.00 · Value: Priceless" },
        { title: "Loyalty", caption: "100% non-refundable friendship." },
      ],
    },
  },
  {
    slug: "chaos-magazine",
    title: "Chaos Monthly",
    occasion: "Best Friends Day",
    tagline: "Tabloid magazine cover celebrating your shared braincell.",
    description:
      "Turn your bestie into the cover star of an iconic best-friends tabloid issue.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 7,
    gamesCount: 5,
    themeColor: "#FFE8D6",
    accentColor: "#C2410C",
    previewStyle: "polaroid",
    defaultContent: {
      recipientName: "Simran",
      senderName: "Ashi",
      headline: "BREAKING: Still sharing one braincell.",
      letterBody:
        "Exclusive interview with my favourite human on earth—covering our questionable decisions and iconic comebacks.",
      songTitle: "Main Title — Upbeat",
      interactiveGameType: "reasons",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80",
          caption: "Paparazzi shot",
        },
      ],
      memoryCards: [
        { title: "Cover story", caption: "How we survived this year together." },
      ],
    },
  },
  {
    slug: "coffee-truce",
    title: "Coffee Truce",
    occasion: "Apology",
    tagline: "Warm café voucher, honest sorry & peace-offering coupon.",
    description:
      "An apologetic café card redeemable for their favourite drink and a genuine heart-to-heart.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 6,
    gamesCount: 4,
    themeColor: "#F5EBE0",
    accentColor: "#7F5539",
    previewStyle: "apology",
    defaultContent: {
      recipientName: "Rhea",
      senderName: "Aryan",
      headline: "One iced coffee + a real sorry.",
      letterBody:
        "I spoke out of turn and I hate that I hurt you. No defensiveness, just me owning it—coffee and your favourite pastry are on me.",
      songTitle: "Café Rain — Acoustic",
      interactiveGameType: "apology",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=800&q=80",
          caption: "Our usual spot",
        },
      ],
      memoryCards: [
        { title: "Voucher #01", caption: "Good for 1x iced latte & 0 excuses." },
      ],
    },
  },
  {
    slug: "player-one",
    title: "Player One",
    occasion: "Boyfriend's Day",
    tagline: "Retro pixel arcade card with stats, hearts & achievements.",
    description:
      "A playful retro-arcade tribute celebrating his green flags, high scores, and unlocked levels.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 7,
    gamesCount: 6,
    themeColor: "#E6F4EA",
    accentColor: "#15803D",
    previewStyle: "softlaunch",
    defaultContent: {
      recipientName: "Dev",
      senderName: "Naina",
      headline: "PLAYER 1: BEST BOYFRIEND",
      letterBody:
        "Unlocked every achievement: patience, terrible puns, carrying heavy bags, and making me feel safe every single day.",
      songTitle: "8-Bit Love — Chiptune",
      interactiveGameType: "hearts",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
          caption: "Co-op mode",
        },
      ],
      memoryCards: [
        { title: "Achievement", caption: "100% listening skills unlocked." },
      ],
    },
  },
  {
    slug: "main-character",
    title: "Main Character",
    occasion: "Girlfriend's Day",
    tagline: "Vintage cinema ticket stub & her starring-role tribute.",
    description:
      "Give her the premiere screening she deserves—complete with ticket stub, cast credits, and director's note.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 7,
    gamesCount: 5,
    themeColor: "#FCE7F3",
    accentColor: "#9D174D",
    previewStyle: "fancam",
    defaultContent: {
      recipientName: "Kiara",
      senderName: "Reyansh",
      headline: "NOW SHOWING: HER ERA",
      letterBody:
        "In every room you walk into, you're effortlessly the main character. Thanks for letting me co-star.",
      songTitle: "Cinema Credits — Strings",
      interactiveGameType: "hearts",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
          caption: "Premiere look",
        },
      ],
      memoryCards: [
        { title: "Critics say", caption: "10/10 smile. Would watch forever." },
      ],
    },
  },
  {
    slug: "same-sky",
    title: "Same Sky",
    occasion: "Long Distance",
    tagline: "Night-sky constellation map connecting your two cities.",
    description:
      "When miles keep you apart, send a starry constellation linking both your skies under one moon.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 8,
    gamesCount: 5,
    themeColor: "#EEF2FF",
    accentColor: "#4338CA",
    previewStyle: "chat",
    defaultContent: {
      recipientName: "Isha",
      senderName: "Raghav",
      headline: "Different cities, same moon.",
      letterBody:
        "Whenever you miss me, step onto the balcony and look up—we're still under the exact same sky.",
      songTitle: "Night Sky — Ambient",
      interactiveGameType: "hearts",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80",
          caption: "Starry evening",
        },
      ],
      memoryCards: [
        { title: "Constellation", caption: "Two dots connected by one promise." },
      ],
    },
  },
  {
    slug: "you-did-it",
    title: "You Did It!",
    occasion: "Congrats",
    tagline: "Celebration ticket for graduations, new jobs & big wins.",
    description:
      "Pop digital confetti for someone who worked hard and finally crossed the finish line.",
    price: 99,
    isNewTemplate: true,
    isActive: true,
    pagesCount: 6,
    gamesCount: 5,
    themeColor: "#EFF6FF",
    accentColor: "#1D4ED8",
    previewStyle: "birthday",
    defaultContent: {
      recipientName: "Aman",
      senderName: "Shruti",
      headline: "Proud of you doesn't cover it.",
      letterBody:
        "You put in the late nights, doubted yourself, kept showing up anyway—and now look at you. So wildly proud!",
      songTitle: "Victory Lap — Synth",
      interactiveGameType: "candles",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80",
          caption: "Big milestone",
        },
      ],
      memoryCards: [
        { title: "Milestone", caption: "You earned every bit of this." },
      ],
    },
  },
];

const INITIAL_LOVE_NOTES = [
  {
    authorName: "Rohan S.",
    occasion: "Birthday",
    message:
      "Sent the link at 12:00 AM sharp with her favourite song playing in the background. She cried happy tears on video call!",
    badge: "😭❤️",
    isFeatured: true,
  },
  {
    authorName: "Ananya M.",
    occasion: "Anniversary",
    message:
      "We were 700km apart for our anniversary and opening this together made it feel like we were in the same room.",
    badge: "✨",
    isFeatured: true,
  },
  {
    authorName: "Kabir V.",
    occasion: "Apology",
    message:
      "White Flag literally saved me. She finally smiled after reading the letter and tapped 'truce' at the end.",
    badge: "🙌",
    isFeatured: true,
  },
  {
    authorName: "Meera K.",
    occasion: "Love letter",
    message:
      "So smooth on mobile! Loved that I could preview everything before paying ₹99 and lock it with our inside-joke password.",
    badge: "💖",
    isFeatured: true,
  },
  {
    authorName: "Dev P.",
    occasion: "Friendship Day",
    message:
      "Patch Notes was hilarious—my best friend screenshotted every single memory card and posted it on her story.",
    badge: "😂🔥",
    isFeatured: true,
  },
  {
    authorName: "Sana R.",
    occasion: "Girlfriend's Day",
    message:
      "Simple, thoughtful, and feels 100x more personal than a generic greeting card.",
    badge: "🥺✨",
    isFeatured: true,
  },
];

export async function seedDatabaseIfEmpty() {
  try {
    let upserted = 0;
    for (const tpl of INITIAL_TEMPLATES) {
      const res = await Template.updateOne(
        { slug: tpl.slug },
        { $setOnInsert: tpl },
        { upsert: true },
      );
      if (res.upsertedCount > 0) {
        upserted += 1;
      }
    }
    if (upserted > 0) {
      console.log(`Seeded ${upserted} template(s) into MongoDB.`);
    }

    const loveNoteCount = await LoveNote.countDocuments();
    if (loveNoteCount === 0) {
      await LoveNote.insertMany(INITIAL_LOVE_NOTES);
      console.log(`Seeded ${INITIAL_LOVE_NOTES.length} love notes into MongoDB.`);
    }

    const adminEmail = "admin@greet.com";
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash("admin123", 10);
      await User.create({
        username: "admin",
        name: "Greet Admin",
        email: adminEmail,
        passwordHash,
        role: "admin",
      });
      console.log("Seeded default admin user: admin / admin@greet.com / admin123");
    } else if (!existingAdmin.username) {
      existingAdmin.username = "admin";
      await existingAdmin.save();
    }
  } catch (error) {
    console.error("Database seeding error:", error.message);
  }
}
