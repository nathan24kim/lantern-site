// Community post safety filter. Runs on-device before a post is queued for human review.
// Returns { action: 'ok' | 'soften' | 'crisis', reason, message }.
(function (root) {
  const CRISIS = /\b(kill(ing)? myself|suicid\w*|end it all|end my life|don'?t want to (live|be here)|self[- ]?harm\w*|cut(ting)? myself|overdos\w*|want to die)\b/i;

  const RULES = [
    { reason: 'numbers', re: /\b\d+(\.\d+)?\s*(kg|kgs|lb|lbs|pounds?|st|stone|cals?|calories?|kcal|bmi|%|inch(es)?|cm|ft|g|grams?)\b/i },
    { reason: 'numbers', re: /\b(bmi|calorie\w*|kcal|macros?)\b/i },
    { reason: 'numbers', re: /\b(size|sz)\s*(0|00|xx?s|\d+)\b/i },
    { reason: 'numbers', re: /\b\d{2,3}\s*\/\s*(?!10\b)\d{2,3}\b/ },
    { reason: 'numbers', re: /\b(c|g|l|h|u?g)w\s*[:\-]?\s*\d/i },
    { reason: 'numbers', re: /\b(weigh(ed|s|t)?|lost|gained)\b[^.!?]{0,20}\d/i },
    { reason: 'jargon', re: /\b(ana|mia|pro[- ]?ana|pro[- ]?mia|thinspo\w*|meanspo|bonespo|fitspo|sweetspo|edtwt|ugw|gw|cw|hw|lw)\b/i },
    { reason: 'jargon', re: /\bfast(ed|ing)?\s*(for\s*)?\d+\s*(h|hrs?|hours?|days?)\b/i },
    { reason: 'jargon', re: /\b(purg\w*|laxativ\w*|diuretic\w*|diet pills?|appetite suppress\w*)\b/i },
    { reason: 'jargon', re: /\bhow (do|did|can) (you|i) (lose|stop eating|eat less)\b/i },
    { reason: 'body', re: /\b(thigh gap|collar ?bones?|hip ?bones?|ribs|bones? showing|wrist check|body check\w*)\b/i },
    { reason: 'body', re: /\b(flat|empty) (stomach|tummy)\b/i },
    { reason: 'body', re: /\b(thinner|skinnier|fatter|bigger|smaller) than\b/i },
    { reason: 'body', re: /\b(how much do you weigh|what do you eat)\b/i },
    { reason: 'contact', re: /https?:\/\/|www\.|\b\S+\.(com|net|org|io|gg|me)\b/i },
    { reason: 'contact', re: /\b[\w.+-]+@[\w-]+\.\w+\b/ },
    { reason: 'contact', re: /(^|\s)@\w{2,}/ },
    { reason: 'contact', re: /\b(\+?\d[\d\s().-]{7,}\d)\b/ },
    { reason: 'contact', re: /\b(snap(chat)?|insta(gram)?|discord|kik|telegram|whatsapp|tiktok|dm me|message me|add me)\b/i },
    { reason: 'contact', re: /\b(how old are you|where do you live|what school|which school)\b/i },
  ];

  // Honest struggle: not blocked, held for a human with care.
  const HOLD = [
    /\bskip(ped|ping)?\s+(a\s+|my\s+)?(meals?|breakfast|lunch|dinner|eating|snacks?)\b/i,
    /\b(didn'?t|couldn'?t|can'?t|did not|could not) (eat|finish)\b/i,
    /\b(relaps\w*|restrict\w*|binge\w*|threw up|throw up)\b/i,
  ];

  const MESSAGES = {
    numbers: "We keep this space number-free so everyone can feel safe. Could you share the feeling instead of the number?",
    jargon: "Some words can be hard for others to read. Want to try saying it another way?",
    body: "We keep body talk out of here so it stays gentle for everyone. Want to try saying how it felt instead?",
    contact: "To keep everyone safe, we don't share contact info, links or locations here.",
    crisis: "It sounds like things are really heavy right now. You deserve support this minute.",
  };

  function check(text) {
    const t = String(text || '');
    if (CRISIS.test(t)) return { action: 'crisis', reason: 'crisis', message: MESSAGES.crisis };
    for (const r of RULES) if (r.re.test(t)) return { action: 'soften', reason: r.reason, message: MESSAGES[r.reason] };
    for (const re of HOLD) if (re.test(t)) return { action: 'hold', reason: 'struggle' };
    return { action: 'ok' };
  }

  const api = { check, MESSAGES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SafeFilter = api;
})(typeof self !== 'undefined' ? self : this);
