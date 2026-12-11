const course = [
  {
    title: "Home row",
    description: "Find the raised marks on F and J, then move out to A and semicolon.",
    drills: [
      ["Start with F and J", "F J", "fj jf ff jj fjf jfj ffj jjf fj jf"],
      ["Middle fingers", "D K", "df jk fd kj dk kd fdk jkd dkj kdf"],
      ["Ring fingers", "S L", "ds kl sd lk sl ls dsl kls sdf jkl"],
      ["Outer keys", "A ;", "ask dad; a sad lad; a salad; a flask; ask all"],
      ["Reach inward", "G H", "a glad lad had a glass; dad had a flask"],
      ["Short words", "Home row", "dad lad add had ash sad dash lash hall half"],
      ["Switch hands", "Home row", "ask dad; dad had a salad; a lad had half"],
      ["Use the semicolon", "Home row and ;", "dad had a glass; a lad had a flask; ask dad"],
      ["Home-row phrases", "Home row", "a glad lad had half a salad; a sad lad had a glass"],
      ["Home-row review", "A S D F G H J K L ;", "a glad lad had a salad; dad had half a glass; ask dad"]
    ]
  },
  {
    title: "Top row",
    description: "Reach up with one finger at a time, from the middle keys to Q and P.",
    drills: [
      ["Index fingers up", "R U", "a rural rush; a glass jar; sugar; a rug"],
      ["Inside reaches", "T Y", "try a hasty study; a dry jar; a rusty tray"],
      ["Middle fingers up", "E I", "read the first slide; the fire is still lit"],
      ["Ring fingers up", "W O", "we saw the owl; the road to the old tower"],
      ["Top-row outer keys", "Q P", "the quail is quiet; pour tea; paper rolls are light"],
      ["Reach with the left hand", "Q W E R T", "we read a letter after tea; try a quieter route"],
      ["Reach with the right hand", "Y U I O P", "your pilot is up high; keep your feet still"],
      ["Top and home rows", "Top and home rows", "quiet water rippled while the gray sky grew darker"],
      ["Switch rows in words", "Top and home rows", "the first light fell past the old road"],
      ["Top-row review", "Q W E R T Y U I O P", "read the first page slowly; the words are easy to get right"]
    ]
  },
  {
    title: "Bottom row",
    description: "Reach down from the home row for V and M, then move toward Z and slash.",
    drills: [
      ["Index fingers down", "V M", "move a warm mug; a red velvet rug lay flat"],
      ["Inside reaches", "B N", "bring a blanket; the train is waiting at the platform"],
      ["C and comma", "C ,", "we can carry the cards, the maps, and the small bag"],
      ["X and period", "X .", "the red fox ran past six tall trees. check the next box."],
      ["Outer keys", "Z /", "start/stop. rain/sun. a lazy fox naps in the breeze."],
      ["Mix all three rows", "A–Z", "a calm breeze moves over the river. we can walk back now."],
      ["Left-hand reaches", "Z X C V B", "zip the black cover. box the extra cables. move the blue canvas."],
      ["Right-hand reaches", "N M , . /", "name, number, note. morning/noon. moon, nation, mountain."],
      ["Alphabet practice", "A–Z", "a quick brown fox jumps over the lazy dog. pack my box with five dozen liquor jugs."],
      ["Bottom-row review", "A–Z , . /", "we can go home, make a cup of tea, and read a few pages. sunrise/sunset."]
    ]
  },
  {
    title: "Numbers and punctuation",
    description: "Start at 5 and 6, then move outward to 1 and 0.",
    drills: [
      ["Middle numbers", "5 6", "5 red pens, 6 blue pens, 55 cards, 66 pages."],
      ["Next pair of numbers", "4 7", "4 birds flew past 7 trees. page 47, row 74."],
      ["Numbers with periods", "3 8", "3.5 miles, 8.6 miles, 38.47 miles, 83.56 miles."],
      ["Numbers with slashes", "2 9", "rooms 29/92, pages 23/98, dates 2/9 and 9/2."],
      ["Outer numbers", "1 0", "10.25, 90.01, 120.05, 3.14159, 12/06/2031."],
      ["Hyphen and equals", "- =", "7-2=5, 9-5=4, 2029-12-06, 15-6=9."],
      ["Quotes and apostrophes", "\" '", "she said, \"i'll meet you here.\" he replied, \"that's great.\""],
      ["Capital letters", "Shift and A–Z", "Maya met Julian in April. They took a train to Lisbon on Sunday."],
      ["Questions and exclamations", "? ! :", "Plan: Pack a light bag. Are you ready? Yes!"],
      ["Brackets and parentheses", "[ ] ( )", "June 14 (version 2): We arrived at 8.45. Check [receipt]."]
    ]
  },
  {
    title: "Full keyboard",
    description: "Practice words, numbers, and symbols together.",
    drills: [
      ["Number-row symbols", "@ # $ % ^", "mail@example.com #42 $19.95 50% 2^8 @north $4.75 25%"],
      ["Operators", "& * _ + < >", "3*4=12, 1+2=3, 4<7, 8>5, R&D, blue_sky, A&B."],
      ["Braces and pipes", "{ } |", "{red|blue} {draft|final} {high|low} left|right {1|0}"],
      ["Backslash and backtick", "\\ ` ~", "C:\\notes\\draft.txt ~home `draft` D:\\work\\typin `final` ~user"],
      ["Paths and URLs", ": / . _ -", "https://example.com/typing-test /docs/lesson_45 notes-v2.txt /work/progress.csv"],
      ["Mixed symbols", "Number row and punctuation", "50% off #7! Cost: $9.99. [A&B] = {x^2 + y*3}; use <tag> | `id` ~test."],
      ["Names and numbers", "Letters and numbers", "Row 8, Seat 19. Avery Kim reserved 4 tickets for the 7:30 show on October 22."],
      ["Longer sentences", "Letters and punctuation", "Outside the station, rain gathered on the steps. Nora folded her map, checked the time, and walked toward the bridge."],
      ["Mixed text", "Full keyboard", "Order #57: 2 notebooks @ $4.50 each. Use code SAVE_25 (valid until 9:00). Reply \"YES\" to confirm."],
      ["Full keyboard challenge", "All printable US QWERTY keys", "A quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. 0123456789 !@#$%^&*() -_=+ [{]} \\| ;:'\" ,<.> /? `~"]
    ]
  }
];

const lessons = [];
for (let stage = 0; stage < course.length; stage++) {
  for (const [title, keys, text] of course[stage].drills) {
    lessons.push({ id: lessons.length + 1, stage, title, keys, text });
  }
}

const testWords = ("little work around world point first think great water house place before change still never under right while learn again carry start where young hand small every help after live sound could both make today state read near paper need part often move tell group line even hold much light good long most take over write open feel home word time high keep name kind next back find give look life want river walk room night door step along turn city close late found plan clear play leave once letters country story animal large morning follow question family explore south north dream book field road rest speak wind window picture quiet town street early study friend begin").split(" ");
