// All user-facing copy lives here so it can be reviewed by a clinician in one place
// and checked automatically by tests/copy-safety.test.js.
(function (root) {
const C = {};

C.cards = [
  // comfort
  { kind: 'comfort', text: "You don't have to be sure about anything to be kind to yourself today." },
  { kind: 'comfort', text: "Rest is not something you have to earn." },
  { kind: 'comfort', text: "Hard days don't erase the brave ones." },
  { kind: 'comfort', text: "You're more than what today looks like." },
  { kind: 'comfort', text: "It's okay if all you did today was get through it." },
  { kind: 'comfort', text: "The loudest voice in your head isn't always the one telling the truth." },
  { kind: 'comfort', text: "You deserve care, even on days you don't feel like you do." },
  { kind: 'comfort', text: "Small, unsure steps still count as steps." },
  { kind: 'comfort', text: "Whatever you're carrying today, you don't have to carry it in silence." },
  { kind: 'comfort', text: "You are allowed to take up space. All of it." },
  { kind: 'comfort', text: "Nothing about today needs to be perfect to be enough." },
  { kind: 'comfort', text: "You were never too much. You were always just right to be here." },
  { kind: 'comfort', text: "Being gentle with yourself is a skill. It's okay to still be learning it." },
  { kind: 'comfort', text: "Your worth isn't something you can lose by having a hard day." },
  // unsure days (validates ambivalence, never argues)
  { kind: 'unsure', text: "Part of you might want things to stay the same. That part is allowed to be heard." },
  { kind: 'unsure', text: "Not knowing what you want yet is a completely honest place to be." },
  { kind: 'unsure', text: "You don't have to decide anything today. You can just be here." },
  { kind: 'unsure', text: "It makes sense that something that felt safe is hard to let go of." },
  { kind: 'unsure', text: "Part of me wants… and part of me is scared of… Both can be true at once." },
  // gentle facts
  { kind: 'fact', text: "Lots of people feel unsure about getting better. Feeling torn is a normal part of the road, not a sign you're doing it wrong." },
  { kind: 'fact', text: "People do get better from this, often with help from others along the way. You get to go at your own pace." },
];

// How the founder is named on their messages. Change this to your first name if you like.
C.creatorName = 'From the founder';

C.cardLabels = { comfort: 'a kind thing', unsure: 'for unsure days', fact: 'something true' };

// Same warmth no matter what the photo shows. The app never looks at the image.
C.mealWords = [
  "You showed up for this meal. That took something.",
  "Thank you for taking care of yourself, even if it felt hard.",
  "However this felt, you did it. Breathe for a moment.",
  "Feeding yourself is an act of respect, whatever the voice says.",
  "You chose you just now. That matters.",
  "If this was a hard one, be extra gentle with yourself for a while.",
  "One meal, one moment. You're doing it.",
  "Your body has been waiting for kindness like this.",
  "That was a brave thing, even if no one else saw it.",
  "You listened to the part of you that wants you to be okay.",
];

C.weather = {
  sunny:  { label: 'Sunny', emoji: '☀️', reply: "Love that for you. Let it be a good day without needing a reason." },
  cloudy: { label: 'Cloudy', emoji: '⛅', reply: "A bit of both today. That's allowed." },
  foggy:  { label: 'Foggy', emoji: '🌫️', reply: "Foggy days are hard to see through. You don't have to figure it all out right now." },
  stormy: { label: 'Stormy', emoji: '⛈️', reply: "That sounds really heavy. If you want, the lantern at the top is here to help you hold on." },
  numb:   { label: 'Numb', emoji: '🫥', reply: "Sometimes feeling nothing is its own kind of tired. Thanks for checking in anyway." },
};

C.greetings = {
  first: "Hi. Glad you're here.",
  back: "Welcome back. No catching up needed.",
  morning: "Good morning. No rush today.",
  afternoon: "Hey. Glad you stopped by.",
  evening: "Evening. You made it through the day.",
  night: "Hey, night owl. Be soft with yourself.",
};

C.pip = [
  "Pip yawns and wiggles happily.",
  "Pip is glad you're here.",
  "Pip does a tiny spin.",
  "Pip leans against your thumb.",
  "Pip hums a sleepy little tune.",
];

C.stories = [
  "The lighthouse keeper's cat had one job: sit in the window and watch the boats come home. Some nights the fog was thick and the cat couldn't see a thing. It sat there anyway, warm against the glass, because being there was the whole point. Every boat came home eventually. They usually do.",
  "In a small town there was a bakery whose oven had a crack in it. The baker almost replaced it, but she noticed the crack made a little whistle when the bread was ready. Customers started coming in just to hear it. Some things that seem broken are just telling you something in their own way.",
  "A moth and a firefly met on a porch one summer night. The moth said, 'I wish I could glow like you.' The firefly said, 'I wish I could fly as quietly as you.' Then they both sat on the porch light and watched the stars, and neither of them wished anything for a while.",
];

C.ground = [
  "Look around. Notice 5 things you can see. Take your time.",
  "Notice 4 things you can feel: your feet, your sleeves, the air.",
  "Listen for 3 sounds, near or far.",
  "Find 2 things you can smell, or just notice the air.",
  "Notice 1 thing you like about this exact moment, even something tiny.",
];

C.wallKinds = { win: 'A win today', hard: 'A hard moment', kind: 'A kind note to someone out there' };
C.reactions = ["Proud of you 🌱", "You're not alone 🫂", "Sending strength 🕯️", "Same here 💛", "Thank you for sharing ✨"];
C.nickA = ['Gentle','Quiet','Brave','Soft','Warm','Sleepy','Kind','Little','Bright','Steady','Cozy','Hopeful'];
C.nickB = ['Fern','Moth','Lantern','Otter','Willow','Sparrow','Moss','Comet','Pebble','Robin','Cloud','Maple'];

C.seedWall = [
  { kind: 'win', nick: 'Quiet Willow', text: "I let my friend pick the place tonight and I didn't spiral about it. Felt kind of free." },
  { kind: 'hard', nick: 'Brave Moth', text: "Today the voice was really loud. I'm still here though. Just needed to say it somewhere." },
  { kind: 'kind', nick: 'Warm Pebble', text: "To whoever is reading this in the middle of the night: you're not the only one awake and you're not the only one trying." },
  { kind: 'win', nick: 'Sleepy Otter', text: "Went to the cinema with my sister. Laughed so hard. I forgot I could do that." },
  { kind: 'kind', nick: 'Steady Fern', text: "Your feelings make sense even when they're messy. Be gentle with yourself tonight." },
  { kind: 'hard', nick: 'Little Comet', text: "Didn't go how I wanted today. Trying to remember one hard day isn't the whole story." },
];

C.postReplies = {
  ok: "Pip is carrying this over. A real person reads every note first, so it'll show up for others soon. You can see it here already.",
  hold: "Thank you for being honest. That takes courage. A real person will read this with care before it's shared. Want the lantern for a minute?",
};

C.jarIdeas = ["Laughing until my stomach hurts", "Being able to think clearly again", "Trips with friends", "Having energy for the things I love", "Being there for my little brother"];

// Crisis resources. VERIFY ALL NUMBERS BEFORE LAUNCH AND EVERY QUARTER.
C.help = {
  US: [
    { name: '988 Suicide & Crisis Lifeline', note: 'Call or text, any time', call: '988', text: '988' },
    { name: 'Crisis Text Line', note: 'Text HOME, any time', textTo: '741741', body: 'HOME' },
    { name: 'ANAD Eating Disorder Helpline', note: 'Weekdays, talk with someone who gets it', call: '18883757767', display: '1-888-375-7767' },
    { name: 'The Trevor Project (LGBTQ+ young people)', note: 'Call any time', call: '18664887386', display: '1-866-488-7386' },
  ],
  CA: [
    { name: '988 Suicide Crisis Helpline', note: 'Call or text, any time', call: '988', text: '988' },
    { name: 'NEDIC', note: 'Eating disorder helpline', call: '18666334220', display: '1-866-633-4220' },
  ],
  GB: [
    { name: 'Samaritans', note: 'Call free, any time', call: '116123', display: '116 123' },
    { name: 'Shout', note: 'Text SHOUT, any time', textTo: '85258', body: 'SHOUT' },
    { name: 'Beat', note: 'Eating disorder helpline', call: '08088010677', display: '0808 801 0677' },
  ],
  AU: [
    { name: 'Lifeline', note: 'Call any time', call: '131114', display: '13 11 14' },
    { name: 'Butterfly Foundation', note: 'Eating disorder helpline', call: '1800334673', display: '1800 33 4673' },
  ],
  TW: [
    { name: 'Ministry of Health and Welfare line (安心專線)', note: 'Free, any time · mostly in Mandarin', call: '1925', display: '1925' },
    { name: 'Lifeline Taiwan (生命線)', note: 'Free call', call: '1995', display: '1995' },
    { name: 'Teacher Chang (張老師)', note: 'Counselling, including eating and body image', call: '1980', display: '1980' },
  ],
};
// Emergency numbers by region (used in the medical red-flags note).
C.emergency = { US: '911', CA: '911', GB: '999', AU: '000', TW: '119' };
// Shown when we can't tell where someone is: a worldwide directory first.
C.helpWorld = { name: 'Find A Helpline', note: 'Free, confidential lines in your country, including eating disorder support', url: 'https://findahelpline.com' };
C.helpEmergency = "If you've fainted, have chest pain, a racing or skipping heart, or feel confused, please call emergency services ({n}) or go to the nearest emergency room. You deserve that care.";


// Today screen: a month of words you simply receive (faith off), and a short devotional for each verse (faith on).
C.days = [
 {
  "title": "Gentle",
  "word": "You can go slowly today.",
  "thought": "This day isn't a race. Slow is still moving, and pausing to breathe is part of the way.",
  "carry": "Slow is allowed."
 },
 {
  "title": "Deserving",
  "word": "A gentle day isn't something you have to prove you deserve.",
  "thought": "Kindness was never a prize for getting things right. It was always meant for you, today included.",
  "carry": "I am allowed a soft day."
 },
 {
  "title": "Enough",
  "word": "You are enough, even before anything happens today.",
  "thought": "Your worth was here when you woke up. It doesn't rise on good days or fall on hard ones.",
  "carry": "There is nothing to prove today."
 },
 {
  "title": "Unsure",
  "word": "You're allowed to be unsure and still be here.",
  "thought": "Not knowing what you want yet is an honest place to stand. Nobody is waiting for you to decide.",
  "carry": "Unsure is still here."
 },
 {
  "title": "Room",
  "word": "There is room for you here.",
  "thought": "You don't have to shrink to fit anywhere. The people who love you want all of you, not less of you.",
  "carry": "I am allowed to take up space."
 },
 {
  "title": "Pause",
  "word": "You can put the heavy things down for a minute. They'll wait.",
  "thought": "Setting something down isn't giving up on it. It's just letting your arms rest for a while.",
  "carry": "For now, my hands can be open."
 },
 {
  "title": "Morning",
  "word": "Today is new, and it doesn't hold yesterday against you.",
  "thought": "Whatever yesterday was, it's over. This morning arrived without asking anything of you.",
  "carry": "I get to begin again."
 },
 {
  "title": "Worth",
  "word": "Nothing about you has to be fixed before you're worth caring for.",
  "thought": "Care isn't a reward at the end of getting better. It belongs to you right in the middle of things, exactly as you are.",
  "carry": "I am worth caring for now."
 },
 {
  "title": "Kindness",
  "word": "You deserve the softness you'd give a friend.",
  "thought": "If someone you love felt the way you feel, you'd be gentle with them. That same gentleness belongs to you too.",
  "carry": "I can be on my own side."
 },
 {
  "title": "Small",
  "word": "Today can be small. Small is still a day lived.",
  "thought": "Not every day has to mean something. Quiet, ordinary days hold you up too.",
  "carry": "A small day still counts."
 },
 {
  "title": "Both",
  "word": "You can feel two things at once.",
  "thought": "Part of you might want change and part of you might be scared of it. Both parts make sense, and neither one is wrong.",
  "carry": "Mixed feelings are still honest feelings."
 },
 {
  "title": "Voices",
  "word": "The voice that's hardest on you isn't the only one in the room.",
  "thought": "Some thoughts shout because they're scared, not because they're right. Quieter, kinder voices are in the room too, even when they're hard to hear.",
  "carry": "I can hear it and still choose kindness."
 },
 {
  "title": "Rest",
  "word": "Rest is a gift, not a prize.",
  "thought": "You don't have to finish everything before you're allowed to stop. Tired is a reason all on its own.",
  "carry": "I can rest without a reason."
 },
 {
  "title": "Before",
  "word": "You were someone worth knowing long before any of this.",
  "thought": "The things that make you you are still there: your humour, your curiosity, the way you notice things. This hard season hasn't erased them.",
  "carry": "I am still me."
 },
 {
  "title": "Weather",
  "word": "Feelings pass through, like weather.",
  "thought": "A heavy cloud can feel permanent. It isn't. You are the sky, not the storm.",
  "carry": "This feeling is visiting. It isn't me."
 },
 {
  "title": "Imperfect",
  "word": "Whatever today holds, you don't have to hold it perfectly.",
  "thought": "Messy days are still real days, and they still matter. Getting it right was never the point.",
  "carry": "Imperfect is allowed here."
 },
 {
  "title": "Company",
  "word": "You don't have to carry this alone.",
  "thought": "Reaching out can feel hard, and that's okay. Even letting one person know you're having a day is a brave thing.",
  "carry": "Someone would be glad to hear from me."
 },
 {
  "title": "Here",
  "word": "Being here is enough for today.",
  "thought": "You don't need a plan or a good mood to belong in this moment. Simply being here is a quiet kind of courage.",
  "carry": "I am here, and that's enough."
 },
 {
  "title": "Breathe",
  "word": "Your breath has been with you all day.",
  "thought": "Breathing keeps going even when everything else feels uncertain. It's a small, steady thing that is always yours.",
  "carry": "In, and out. That's all."
 },
 {
  "title": "Still",
  "word": "Stillness is allowed.",
  "thought": "You don't have to fill every moment. Some of the kindest moments are the quiet ones where nothing happens at all.",
  "carry": "I can be still."
 },
 {
  "title": "Light",
  "word": "A little light is still light.",
  "thought": "Hope doesn't have to be bright to be real. Even a flicker is enough to see the next step by.",
  "carry": "A little light is enough."
 },
 {
  "title": "Home",
  "word": "You are welcome in your own life.",
  "thought": "There may be days when you feel like a visitor in your own story. It's still yours, and there's still a place for you in it.",
  "carry": "I belong in my own life."
 },
 {
  "title": "Hope",
  "word": "Hope can be quiet and still be hope.",
  "thought": "Hope doesn't have to feel certain. It can be as soft as wondering whether tomorrow might be a little kinder.",
  "carry": "Maybe is a kind of hope."
 },
 {
  "title": "Wonder",
  "word": "The world still has lovely things in it.",
  "thought": "Clouds, songs, a friend's laugh, a cat in a sunny window. Lovely things keep happening, even on days you can't feel them.",
  "carry": "Something lovely is out there today."
 },
 {
  "title": "Belong",
  "word": "You belong, even on days you don't feel like it.",
  "thought": "Belonging isn't something you have to keep up. The people and places that love you hold a space for you either way.",
  "carry": "There is a place for me."
 },
 {
  "title": "Tender",
  "word": "It's okay to be tender right now.",
  "thought": "Healing can leave you feeling raw and soft around the edges. That softness isn't weakness; it's part of coming back to yourself.",
  "carry": "Soft is not the same as weak."
 },
 {
  "title": "Patience",
  "word": "You can be patient with yourself.",
  "thought": "Change often happens slowly, in ways that are hard to see from the inside. You are allowed all the time it takes.",
  "carry": "There's no rush."
 },
 {
  "title": "Held",
  "word": "You are held by more than you know.",
  "thought": "People who care about you, memories that warm you, and small comforts around you are all part of what holds you up. You don't have to see them all for them to be there.",
  "carry": "I am held."
 },
 {
  "title": "Honest",
  "word": "Your feelings make sense, even the messy ones.",
  "thought": "You don't have to tidy your feelings before they count. Honest is better than neat.",
  "carry": "My feelings are allowed."
 },
 {
  "title": "Welcome",
  "word": "Whenever you come back, you're welcome.",
  "thought": "There's nothing to catch up on and nothing you've missed. You're welcome here exactly as you are, any day.",
  "carry": "I can always come back."
 }
];
C.devotions = {
 "Psalm 139:14": {
  "thought": "This verse is about being made with care, not about how anyone looks. You were wonderfully made as a person: your heart, your mind, your whole self.",
  "prayer": "Thank you for making me with care."
 },
 "Matthew 11:28-29": {
  "thought": "Jesus doesn't say \"try harder\" here. He says come, and he calls himself gentle. You can bring your tiredness to him exactly as it is.",
  "prayer": "Jesus, I'm tired. Let me rest with you."
 },
 "Isaiah 41:10": {
  "thought": "God doesn't wait for you to stop being afraid before he comes close. He says he is with you and will hold you up, even on shaky days.",
  "prayer": "Hold me up today. I'm leaning on you."
 },
 "Zephaniah 3:17": {
  "thought": "This verse pictures God singing, not keeping score. He is glad over you on this ordinary, unfinished day.",
  "prayer": "Thank you for being glad over me."
 },
 "Psalm 23:1-3": {
  "thought": "The shepherd leads the sheep into rest; they don't have to find it alone. You don't have to arrange your own green pasture today.",
  "prayer": "Shepherd, lead me to still waters today."
 },
 "Psalm 34:18": {
  "thought": "A broken heart doesn't keep God away. It's the very place this verse says he comes close. You don't have to tidy your feelings before you bring them.",
  "prayer": "Come close to me in the hurting places."
 },
 "Psalm 46:1": {
  "thought": "A refuge is a safe place to run to. God isn't far off, waiting for you to get it together; he is present help, right now.",
  "prayer": "Be my safe place today."
 },
 "Psalm 46:10": {
  "thought": "Being still isn't one more thing to get right. It's an invitation to stop, breathe, and let God be God for a while.",
  "prayer": "Help me rest in knowing you are here."
 },
 "Isaiah 43:1": {
  "thought": "God knows you by name, not by a label or a struggle. You are his, and that doesn't change from day to day.",
  "prayer": "Thank you for knowing my name."
 },
 "Isaiah 42:3": {
  "thought": "A dimly burning wick is just a little flame, and God protects it. If your hope feels small today, it is still guarded with care.",
  "prayer": "Please keep my small light burning."
 },
 "Isaiah 49:15": {
  "thought": "Even the strongest love we know on earth can falter, but God says he will not forget you. You are remembered, always.",
  "prayer": "Thank you for never forgetting me."
 },
 "Jeremiah 31:3": {
  "thought": "This love began long before today and it won't run out. God draws you with kindness, not pressure.",
  "prayer": "Draw me close with your kindness."
 },
 "Lamentations 3:22-23": {
  "thought": "These words were written in grief, and still they found mercy each morning. Today's mercy is already here, freely given.",
  "prayer": "Thank you for mercy that is new this morning."
 },
 "Deuteronomy 31:8": {
  "thought": "God goes ahead of you into today. Whatever is waiting there, you won't meet it by yourself.",
  "prayer": "Go before me, and stay beside me."
 },
 "Psalm 147:3": {
  "thought": "Healing is gentle work, and God does it tenderly, like someone binding a wound with care. There's no rush in his hands.",
  "prayer": "Be gentle with the broken places in me."
 },
 "Psalm 56:8": {
  "thought": "God keeps your tears like something precious. Nothing you've felt has been wasted or unseen.",
  "prayer": "Thank you for seeing every tear."
 },
 "Psalm 4:8": {
  "thought": "At the end of the day, you can lay it all down. Safety comes from God, not from having done everything right.",
  "prayer": "I lay this day down. Keep me safe tonight."
 },
 "Psalm 62:1": {
  "thought": "Rest is found in God, not in getting things right. You can set down the effort of being good enough and simply be his.",
  "prayer": "Let my soul rest in you alone."
 },
 "Psalm 18:19": {
  "thought": "God brought David out into a wide, open place because he delighted in him. Delight, not duty, is how God looks at you too.",
  "prayer": "Thank you for delighting in me."
 },
 "Isaiah 66:13": {
  "thought": "God describes his comfort like a mother holding her child. You don't have to be strong to be comforted.",
  "prayer": "Comfort me like that today."
 },
 "John 14:27": {
  "thought": "The peace Jesus gives doesn't depend on a calm day or a quiet mind. It's offered to you even in the middle of the noise.",
  "prayer": "Jesus, give me your peace right now."
 },
 "Romans 8:38-39": {
  "thought": "Paul names everything he can think of and says none of it can separate us from God's love. A hard day can't either.",
  "prayer": "Thank you that nothing can take your love away."
 },
 "Psalm 94:19": {
  "thought": "Even when your thoughts are loud and crowded, God's comfort can reach you there. You don't have to quiet them first.",
  "prayer": "Bring your comfort into my loud thoughts."
 },
 "2 Corinthians 12:9": {
  "thought": "Paul found that grace showed up most in weakness. You don't have to be strong for God to be near; grace is enough, even when you aren't.",
  "prayer": "Your grace is enough for me today."
 },
 "Philippians 4:6-7": {
  "thought": "This isn't a rule against worrying. It's an invitation to hand your worries over and let God's peace keep watch over your heart.",
  "prayer": "Here are my worries. Please keep watch."
 },
 "1 Peter 5:7": {
  "thought": "You can hand God every worry, even the ones that feel silly or too much. He cares for you, and that's the whole reason.",
  "prayer": "I give you what I'm carrying."
 },
 "Isaiah 54:10": {
  "thought": "Even if everything around you shifts, God's kindness toward you stays put. It isn't going anywhere.",
  "prayer": "Thank you that your kindness stays."
 },
 "Romans 15:13": {
  "thought": "Hope here is something God fills you with, not something you have to produce. You can simply receive it.",
  "prayer": "Fill me with your hope and peace."
 },
 "Psalm 91:4": {
  "thought": "The picture is a bird sheltering its young under its wings. You can hide there a while, without explaining anything.",
  "prayer": "Cover me, and let me rest under your wings."
 },
 "Psalm 116:7": {
  "thought": "The psalmist speaks kindly to their own soul: you can rest now. God has been good, and rest is welcome here.",
  "prayer": "Let my soul come home to rest in you."
 }
};
C.heavy = {
  title: 'For heavy days',
  intro: "You don't have to do anything with this feeling. Here are a few soft places to land, if any of them help.",
};
C.sit = { title: 'Something to sit with' };
C.todayEnd = "That's all for today. There's nothing more to do.";

// Opt-in faith content. Scripture: World English Bible (Public Domain), quoted exactly.
// Chosen with care: no fasting, 'temple', 'deny yourself' or appearance verses (see docs/research/faith.md).
C.verses = [
 {
  "ref": "Psalm 139:14",
  "text": "I will give thanks to you, for I am fearfully and wonderfully made. Your works are wonderful. My soul knows that very well.",
  "reflect": "You were made with care, and that has never changed."
 },
 {
  "ref": "Matthew 11:28-29",
  "text": "Come to me, all you who labor and are heavily burdened, and I will give you rest. Take my yoke upon you, and learn from me, for I am gentle and humble in heart; and you will find rest for your souls.",
  "reflect": "Jesus offers rest, not another task."
 },
 {
  "ref": "Isaiah 41:10",
  "text": "Don't you be afraid, for I am with you. Don't be dismayed, for I am your God. I will strengthen you. Yes, I will help you. Yes, I will uphold you with the right hand of my righteousness.",
  "reflect": "You are being held, even on shaky days."
 },
 {
  "ref": "Zephaniah 3:17",
  "text": "Yahweh, your God, is among you, a mighty one who will save. He will rejoice over you with joy. He will calm you in his love. He will rejoice over you with singing.",
  "reflect": "God sings over you, just as you are."
 },
 {
  "ref": "Psalm 23:1-3",
  "text": "Yahweh is my shepherd: I shall lack nothing. He makes me lie down in green pastures. He leads me beside still waters. He restores my soul. He guides me in the paths of righteousness for his name's sake.",
  "reflect": "Rest is something you are led into, not something you earn."
 },
 {
  "ref": "Psalm 34:18",
  "text": "Yahweh is near to those who have a broken heart, and saves those who have a crushed spirit.",
  "reflect": "Hurting does not push God away; it draws him near."
 },
 {
  "ref": "Psalm 46:1",
  "text": "God is our refuge and strength, a very present help in trouble.",
  "reflect": "There is a safe place, right now."
 },
 {
  "ref": "Psalm 46:10",
  "text": "Be still, and know that I am God. I will be exalted among the nations. I will be exalted in the earth.",
  "reflect": "It is okay to stop and simply breathe."
 },
 {
  "ref": "Isaiah 43:1",
  "text": "But now Yahweh who created you, Jacob, and he who formed you, Israel, says: \"Don't be afraid, for I have redeemed you. I have called you by your name. You are mine.",
  "reflect": "You are known by name and you belong."
 },
 {
  "ref": "Isaiah 42:3",
  "text": "He won't break a bruised reed. He won't quench a dimly burning wick. He will faithfully bring justice.",
  "reflect": "Even a small flicker of hope is treated tenderly."
 },
 {
  "ref": "Isaiah 49:15",
  "text": "Can a woman forget her nursing child, that she should not have compassion on the son of her womb? Yes, these may forget, yet I will not forget you!",
  "reflect": "You are not forgotten."
 },
 {
  "ref": "Jeremiah 31:3",
  "text": "Yahweh appeared of old to me, saying, \"Yes, I have loved you with an everlasting love. Therefore I have drawn you with loving kindness.",
  "reflect": "This love was there before today and will outlast it."
 },
 {
  "ref": "Lamentations 3:22-23",
  "text": "It is because of Yahweh's loving kindnesses that we are not consumed, because his compassion doesn't fail. They are new every morning. Great is your faithfulness.",
  "reflect": "Every morning is a fresh start, freely given."
 },
 {
  "ref": "Deuteronomy 31:8",
  "text": "Yahweh himself is who goes before you. He will be with you. He will not fail you nor forsake you. Don't be afraid. Don't be discouraged.",
  "reflect": "You don't walk into today alone."
 },
 {
  "ref": "Psalm 147:3",
  "text": "He heals the broken in heart, and binds up their wounds.",
  "reflect": "Healing is gentle work, and God is in it with you."
 },
 {
  "ref": "Psalm 56:8",
  "text": "You count my wanderings. You put my tears into your container. Aren't they in your book?",
  "reflect": "Not one tear goes unseen."
 },
 {
  "ref": "Psalm 4:8",
  "text": "In peace I will both lay myself down and sleep, for you, Yahweh alone, make me live in safety.",
  "reflect": "Tonight you can set it all down."
 },
 {
  "ref": "Psalm 62:1",
  "text": "My soul rests in God alone. My salvation is from him.",
  "reflect": "Your worth rests in God, not in getting things right."
 },
 {
  "ref": "Psalm 18:19",
  "text": "He brought me out also into a large place. He delivered me, because he delighted in me.",
  "reflect": "You are delighted in."
 },
 {
  "ref": "Isaiah 66:13",
  "text": "As one whom his mother comforts, so I will comfort you. You will be comforted in Jerusalem.",
  "reflect": "Comfort is offered to you like a parent's arms."
 },
 {
  "ref": "John 14:27",
  "text": "Peace I leave with you. My peace I give to you; not as the world gives, I give to you. Don't let your heart be troubled, neither let it be fearful.",
  "reflect": "A peace that doesn't depend on a perfect day."
 },
 {
  "ref": "Romans 8:38-39",
  "text": "For I am persuaded that neither death, nor life, nor angels, nor principalities, nor things present, nor things to come, nor powers, nor height, nor depth, nor any other created thing will be able to separate us from God's love which is in Christ Jesus our Lord.",
  "reflect": "Nothing, not even a hard day, can separate you from this love."
 },
 {
  "ref": "Psalm 94:19",
  "text": "In the multitude of my thoughts within me, your comforts delight my soul.",
  "reflect": "When thoughts get loud, comfort is still close."
 },
 {
  "ref": "2 Corinthians 12:9",
  "text": "He has said to me, \"My grace is sufficient for you, for my power is made perfect in weakness.\" Most gladly therefore I will rather glory in my weaknesses, that the power of Christ may rest on me.",
  "reflect": "Grace is enough, and you don't have to be."
 },
 {
  "ref": "Philippians 4:6-7",
  "text": "In nothing be anxious, but in everything, by prayer and petition with thanksgiving, let your requests be made known to God. And the peace of God, which surpasses all understanding, will guard your hearts and your thoughts in Christ Jesus.",
  "reflect": "Any worry can be handed over, and peace can keep watch."
 },
 {
  "ref": "1 Peter 5:7",
  "text": "casting all your worries on him, because he cares for you.",
  "reflect": "You are cared for, worries and all."
 },
 {
  "ref": "Isaiah 54:10",
  "text": "For the mountains may depart, and the hills be removed; but my loving kindness will not depart from you, and my covenant of peace will not be removed,\" says Yahweh who has mercy on you.",
  "reflect": "This kindness stays."
 },
 {
  "ref": "Romans 15:13",
  "text": "Now may the God of hope fill you with all joy and peace in believing, that you may abound in hope, in the power of the Holy Spirit.",
  "reflect": "Hope is a gift, not a grade."
 },
 {
  "ref": "Psalm 91:4",
  "text": "He will cover you with his feathers. Under his wings you will take refuge. His faithfulness is your shield and rampart.",
  "reflect": "You can hide under those wings for a while."
 },
 {
  "ref": "Psalm 116:7",
  "text": "Return to your rest, my soul, for Yahweh has dealt bountifully with you.",
  "reflect": "Your soul is welcome to rest."
 }
];
C.prayers = {
 "before": "God, be with me at this table. I don't have to do this alone.",
 "after": "Thank you for caring for me. Quiet the loud thoughts, and let me rest in your kindness.",
 "guilt": "You are not disappointed in me. Help me receive your grace today.",
 "hard": "I'm struggling. Please hold me, just for this next breath.",
 "night": "I lay this day down. Keep me safe while I sleep.",
 "good": "Thank you for this small light. Let it stay a while."
};
C.bibleCredit = 'Scripture: World English Bible (Public Domain)';

// Pip's little adventures while you were away (never sad, never hungry, never missed you in a guilty way).
C.postcards = [
 "Pip went to the seaside and brought you a smooth grey pebble. It's warm from the sun.",
 "Pip found a field of tiny white flowers and saved one for you.",
 "Pip sat on a hill and watched the clouds. One looked like a teacup.",
 "Pip visited a library and fell asleep in the poetry section. Pip says it was lovely.",
 "Pip followed a firefly through the woods and came back with a glowing story.",
 "Pip watched the rain from under a wide green leaf and thought of you."
];

if (typeof module !== 'undefined' && module.exports) module.exports = C; else root.CONTENT = C;
})(typeof self !== 'undefined' ? self : this);
