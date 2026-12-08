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
