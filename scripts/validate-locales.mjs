import { readFileSync } from "node:fs";

const locales = ["en", "as", "sa", "hi"];
const requiredThemes = ["assamese", "ghibli", "bts", "rdr2", "shawshank"];

function flatten(value, prefix = "") {
  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return child && typeof child === "object" && !Array.isArray(child)
      ? flatten(child, path)
      : [path];
  }).sort();
}

const dictionaries = Object.fromEntries(locales.map((locale) => [
  locale,
  JSON.parse(readFileSync(new URL(`../i18n/messages/${locale}.json`, import.meta.url), "utf8"))
]));

const expected = flatten(dictionaries.en);
for (const locale of locales) {
  const actual = flatten(dictionaries[locale]);
  const missing = expected.filter((key) => !actual.includes(key));
  const extra = actual.filter((key) => !expected.includes(key));
  if (missing.length || extra.length) {
    throw new Error(`${locale}: translation keys differ. Missing: ${missing.join(", ")}. Extra: ${extra.join(", ")}`);
  }
  for (const theme of requiredThemes) {
    for (const field of ["name", "tagline", "description"]) {
      if (!dictionaries[locale].Themes?.[theme]?.[field]) {
        throw new Error(`${locale}: missing Themes.${theme}.${field}`);
      }
    }
  }
}

const hasRange = (value, start, end) => [...value].some((char) => {
  const code = char.codePointAt(0);
  return code >= start && code <= end;
});
if (!hasRange(dictionaries.as.Language.assamese, 0x0980, 0x09ff)) {
  throw new Error("Assamese language label must use Assamese script.");
}
for (const locale of ["hi", "sa"]) {
  const label = locale === "hi" ? dictionaries[locale].Language.hindi : dictionaries[locale].Language.sanskrit;
  if (!hasRange(label, 0x0900, 0x097f)) {
    throw new Error(`${locale} language label must use Devanagari script.`);
  }
}

console.log(`Validated ${locales.length} locales, ${expected.length} message keys and ${requiredThemes.length * locales.length} theme-language combinations.`);
