const harmfulWords: Record<string, { reason: string; alternative: string }> = {
  hate: { reason: "Promotes hostility and negativity towards others", alternative: "disagree with / dislike" },
  kill: { reason: "References violence and can be threatening", alternative: "defeat / beat / overcome" },
  die: { reason: "Can be used to wish harm on others", alternative: "lose / fail" },
  stupid: { reason: "Derogatory term that demeans intelligence", alternative: "misguided / mistaken" },
  idiot: { reason: "Insulting term targeting a person's intelligence", alternative: "someone I disagree with" },
  dumb: { reason: "Derogatory and ableist language", alternative: "uninformed / mistaken" },
  ugly: { reason: "Body-shaming language that attacks appearance", alternative: "not my style / different" },
  fat: { reason: "Body-shaming language that targets physical appearance", alternative: "different body type" },
  loser: { reason: "Demeaning term that devalues a person", alternative: "someone having a tough time" },
  trash: { reason: "Dehumanizing language when directed at people", alternative: "not great / needs improvement" },
  moron: { reason: "Insulting term targeting intelligence", alternative: "someone who made a mistake" },
  fool: { reason: "Demeaning term that belittles others", alternative: "someone who was mistaken" },
  shut: { reason: "Often used aggressively to silence others (shut up)", alternative: "please be quiet / let's move on" },
  racist: { reason: "Serious accusation that should be used carefully", alternative: "biased / prejudiced" },
  sexist: { reason: "Serious accusation that should be used carefully", alternative: "biased / showing prejudice" },
  retard: { reason: "Extremely offensive ableist slur", alternative: "slow / delayed" },
  suck: { reason: "Vulgar expression often used to demean", alternative: "not great / disappointing" },
  damn: { reason: "Mild profanity that can be offensive", alternative: "darn / dang" },
  hell: { reason: "Profanity that can be offensive in context", alternative: "heck" },
  crap: { reason: "Vulgar term", alternative: "not good / poor quality" },
  jerk: { reason: "Insulting term directed at a person", alternative: "unkind person / rude person" },
  creep: { reason: "Derogatory label that can be harmful", alternative: "uncomfortable person / someone who makes others uneasy" },
  freak: { reason: "Dehumanizing term that otherizes people", alternative: "unique person / someone different" },
  pathetic: { reason: "Extremely demeaning and dismissive language", alternative: "disappointing / needs improvement" },
  worthless: { reason: "Deeply harmful term that devalues human worth", alternative: "not useful in this context" },
  disgusting: { reason: "Strong negative term often used to dehumanize", alternative: "unpleasant / not appealing" },
};

export interface FilterResult {
  isHarmful: boolean;
  flaggedWords: Array<{
    word: string;
    reason: string;
    alternative: string;
  }>;
  originalText: string;
  suggestedText: string;
}

export const checkContent = (text: string): FilterResult => {
  const words = text.toLowerCase().split(/\s+/);
  const flagged: FilterResult["flaggedWords"] = [];

  words.forEach((word) => {
    const cleaned = word.replace(/[^a-z]/g, "");
    if (harmfulWords[cleaned]) {
      flagged.push({
        word: cleaned,
        reason: harmfulWords[cleaned].reason,
        alternative: harmfulWords[cleaned].alternative,
      });
    }
  });

  let suggestedText = text;
  flagged.forEach(({ word, alternative }) => {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    suggestedText = suggestedText.replace(regex, alternative);
  });

  return {
    isHarmful: flagged.length > 0,
    flaggedWords: flagged,
    originalText: text,
    suggestedText,
  };
};
