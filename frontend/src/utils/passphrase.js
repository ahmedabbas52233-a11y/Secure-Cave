const WORDS = [
  "abacus","abbey","ablaze","aboard","acorn","actor","acute","adept","adobe","agile",
  "alarm","album","alert","algae","alien","alley","allow","aloft","along","alter",
  "amber","ample","angel","ankle","annex","anvil","apart","apple","apron","arena",
  "armor","aroma","array","arrow","ashen","atlas","attic","audit","badge","baker",
  "bamboo","baron","basic","basin","batch","baton","bayou","beach","beard","bench",
  "bevel","birch","bison","blade","blank","blaze","bleak","bless","bliss","block",
  "blown","blunt","board","bonus","boost","boxer","brain","brake","brand","brave",
  "bread","breed","brick","bride","brief","brine","brisk","brook","brown","brush",
  "bulky","burst","cabin","cable","cadet","camel","candy","cargo","carve","cedar",
  "chalk","charm","chase","chess","chief","chili","choir","chord","civic","civil",
  "clamp","clash","clasp","class","clean","clear","clerk","cliff","climb","cloak",
  "clock","cloud","clove","comet","comic","coral","crane","crawl","cream","creek",
  "crisp","cross","crowd","crown","cubic","cycle","daisy","dealt","debut","depot",
  "derby","digit","dingo","disco","diver","dodge","donor","doubt","draft","drain",
  "drape","dream","drill","drink","drove","duchy","dwarf","easel","eight","elder",
  "ember","empty","enjoy","epoch","equal","event","exact","extra","fable","faith",
  "fancy","fatal","feast","fence","feral","ferry","fetch","fever","finch","fixed",
  "flake","flame","flash","flask","fleet","flesh","flint","float","flock","flood",
  "flora","flour","flute","focal","forge","forth","forum","found","frame","frank",
  "frost","fruit","fungi","gavel","gecko","genre","giant","gland","glare","glide",
  "glint","globe","gloss","glove","gnome","gorge","grace","grade","grain","grand",
  "grant","grasp","gravel","graze","green","grief","grill","grind","grove","guava",
  "guile","gusto","haste","haven","hazel","heist","helix","heron","hinge","hippo",
  "hoist","holly","honor","hound","hover","humid","humor","husky","igloo","pixel",
];
export function generatePassphrase(wordCount = 5, separator = "-") {
  const buf = new Uint32Array(wordCount);
  crypto.getRandomValues(buf);
  return Array.from(buf, n => WORDS[n % WORDS.length]).join(separator);
}
