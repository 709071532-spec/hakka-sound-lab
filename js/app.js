"use strict";

const byId = (id) => document.getElementById(id);
const element = (tag, value, className) => {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  if (className) node.className = className;
  return node;
};

const search = byId("search");
const category = byId("category");
const verification = byId("verification");
const verificationLabel = (word) => word.verified ? "已查證" : "AI 整理・待人工核對";
const normalize = (value) => value.toLowerCase().normalize("NFKD")
  .replace(/[\p{M}ˊˇˋˆ+]/gu, "").replace(/\s+/g, " ").trim();

for (const group of new Set(vocabulary.map((word) => word.category))) {
  category.add(new Option(group, group));
}

const wordIndex = vocabulary.map((word) => ({
  word,
  exact: [word.traditional, word.hakkaPinyin, word.mandarinPinyin, word.english,
    word.japaneseApproximation, word.japaneseMeaning, word.meaning].join(" ").toLowerCase(),
})).map((entry) => ({ ...entry, folded: normalize(entry.exact) }));

function cell(row, label, ...children) {
  const node = element("div", undefined, "lex-cell");
  node.setAttribute("role", "cell");
  const caption = element("span", label, "cell-label");
  caption.setAttribute("aria-hidden", "true");
  node.append(caption, ...children);
  row.append(node);
}

function makeWordRow(word) {
  const row = element("div", undefined, "lex-row word-row");
  row.setAttribute("role", "row");
  const copy = element("button", "複製拼音", "button ghost copy-word");
  copy.type = "button";
  copy.setAttribute("aria-label", "複製「" + word.traditional + "」的四縣腔拼音");
  copy.addEventListener("click", () => copyText(word.hakkaPinyin, "四縣腔拼音", copy));

  const details = element("details");
  details.append(element("summary", "資料來源"), element("p", word.source), element("p", word.verifyNote));

  const english = element("span", word.english);
  english.lang = "en";
  const kana = element("span", word.japaneseApproximation);
  kana.lang = "ja";
  const japaneseMeaning = element("span", word.japaneseMeaning);
  japaneseMeaning.lang = "ja";
  const approximation = element("p", "近似音　", "japanese-line");
  approximation.append(kana);
  const meaning = element("p", "詞義　", "japanese-line");
  meaning.append(japaneseMeaning);

  cell(row, "客語詞彙", element("strong", word.traditional, "word"), element("p", word.meaning, "word-meaning"));
  cell(row, "四縣腔拼音", element("strong", word.hakkaPinyin, "romanization"), copy);
  cell(row, "漢語拼音", element("span", word.mandarinPinyin));
  cell(row, "英文翻譯", english);
  cell(row, "日文對照", approximation, meaning);
  cell(row, "分類與查證", element("span", word.category, "category-tag"),
    element("span", verificationLabel(word), word.verified ? "verified" : "pending"), details);
  return row;
}

function renderVocabulary() {
  const query = search.value.trim().toLowerCase();
  const folded = normalize(query);
  const matches = wordIndex.filter(({ word, exact, folded: indexed }) => {
    const keywordMatches = exact.includes(query) || (folded && indexed.includes(folded));
    return keywordMatches && (!category.value || category.value === word.category)
      && (!verification.value || (verification.value === "verified") === word.verified);
  });
  byId("vocabulary").replaceChildren(...matches.map(({ word }) => makeWordRow(word)));
  byId("result-count").textContent = "顯示 " + matches.length + " / " + vocabulary.length + " 筆詞彙";
  byId("empty").hidden = matches.length > 0;
  byId("vocabulary").parentElement.hidden = matches.length === 0;
}

function clearFilters() {
  for (const control of [search, category, verification]) control.value = "";
  renderVocabulary();
  search.focus();
}

async function copyText(value, label, trigger) {
  try {
    await navigator.clipboard.writeText(value);
    showCopyStatus("已複製" + label);
  } catch {
    const dialog = byId("manual-copy");
    byId("manual-text").value = value;
    showCopyStatus("自動複製失敗，請手動複製");
    dialog.showModal();
    byId("manual-text").focus();
    byId("manual-text").select();
    dialog.addEventListener("close", () => trigger.focus(), { once: true });
  }
}

let copyTimer;
function showCopyStatus(message) {
  const status = byId("copy-status");
  status.textContent = message;
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { status.textContent = ""; }, 2500);
}

search.addEventListener("input", renderVocabulary);
category.addEventListener("change", renderVocabulary);
verification.addEventListener("change", renderVocabulary);
byId("clear").addEventListener("click", clearFilters);
byId("empty-clear").addEventListener("click", clearFilters);
renderVocabulary();

const catalog = { theme: themes, genre: genres, mood: moods, context: contexts };
const selectionFields = Object.keys(catalog).map(byId);
const wordsByName = new Map(vocabulary.map((word) => [word.traditional, word]));
const sections = [
  { tag: "Verse", label: "主歌" },
  { tag: "Chorus", label: "副歌" },
  { tag: "Bridge", label: "橋段" },
];
let revision = 0;
let outlineText = "";

for (const field of selectionFields) {
  catalog[field.id].forEach((item, index) => field.add(new Option(item.label, index)));
  field.addEventListener("change", () => {
    revision = 0;
    renderSong();
  });
}

function describeWord(word) {
  return word.traditional + "（" + word.hakkaPinyin + "）";
}

function renderSong() {
  const [theme, genre, mood, context] = selectionFields.map((field) => catalog[field.id][field.selectedIndex]);
  const titleRows = Array.from({ length: 3 }, (_, index) => {
    const title = theme.titles[(revision + index) % theme.titles.length];
    const entry = element("li");
    entry.append(element("strong", title.join("・")), element("span",
      title.map((name) => wordsByName.get(name).hakkaPinyin).join(" / "), "romanization"));
    return entry;
  });
  byId("song-titles").replaceChildren(...titleRows);

  const recommended = theme.words.map((name) => wordsByName.get(name));
  const cues = [context.cue, mood.cue, genre.cue];
  const parts = sections.map((section, index) => {
    const variants = theme.sections[index];
    const start = (index * 2 + revision) % recommended.length;
    const terms = [recommended[start], recommended[(start + 1) % recommended.length]];
    return {
      ...section,
      hint: variants[revision % variants.length] + cues[index],
      words: terms.map(describeWord).join("、"),
    };
  });
  byId("song-outline").replaceChildren(...parts.map((part) => {
    const panel = element("article");
    panel.append(element("h4", part.label + " · " + part.tag), element("p", part.hint),
      element("p", part.words, "part-words"));
    return panel;
  }));
  byId("song-words").replaceChildren(...recommended.map((word) => element("li", describeWord(word))));
  renderPrompt(theme, genre, mood, context, parts);
  outlineText = [theme.label + "／" + genre.label + "／" + mood.label + "／" + context.label,
    ...parts.map((part) => "[" + part.tag + "] " + part.label + "\n" + part.hint + "\n詞彙：" + part.words)].join("\n\n");
}

byId("song-settings").addEventListener("submit", (event) => {
  event.preventDefault();
  revision = (revision + 1) % 30;
  renderSong();
});
byId("randomize").addEventListener("click", () => {
  const previous = selectionFields.map((field) => field.selectedIndex);
  for (const field of selectionFields) field.selectedIndex = Math.floor(Math.random() * field.length);
  if (selectionFields.every((field, index) => field.selectedIndex === previous[index])) {
    const themeField = selectionFields[0];
    themeField.selectedIndex = (themeField.selectedIndex + 1) % themeField.length;
  }
  revision = 0;
  renderSong();
});
byId("copy-outline").addEventListener("click", (event) => copyText(outlineText, "歌詞大綱", event.currentTarget));
renderSong();

function renderPrompt(theme, genre, mood, context, parts) {
  byId("style-prompt").value = [
    "Language: Taiwanese Hakka language (Sixian Hakka dialect).",
    "Music genre: " + genre.english + ".",
    "Mood: " + mood.english + ".",
    "Instruments: " + genre.instruments + ".",
    "Vocal style: " + genre.vocals + ". Prioritize clear diction and natural Sixian phrasing.",
    "Tempo: " + mood.bpm + " BPM.",
    "Song structure: Intro → Verse → Chorus → Verse → Chorus → Bridge → Final Chorus → Outro.",
    "Creative theme: " + theme.english + ".",
    "Setting: " + context.english + ".",
  ].join("\n");
  const lyrics = parts.map((part) => "[" + part.tag + "]\n（在此填入四縣腔客語歌詞）\n創作方向：" +
    part.hint + "\n可用詞彙：" + part.words);
  byId("lyrics-template").value = [...lyrics, "[Final Chorus]\n（重唱副歌或改寫最後一句）"].join("\n\n");
}

for (const [buttonId, fieldId, label] of [
  ["copy-style", "style-prompt", "英文提示詞"],
  ["copy-lyrics", "lyrics-template", "歌詞模板"],
]) {
  byId(buttonId).addEventListener("click", (event) => copyText(byId(fieldId).value, label, event.currentTarget));
}
