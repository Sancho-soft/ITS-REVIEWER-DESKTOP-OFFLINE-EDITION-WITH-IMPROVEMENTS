import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const desktopDir = path.resolve(__dirname, "..");
const seedSqlPath = path.resolve(desktopDir, "../supabase/seed.sql");
const outPath = path.resolve(desktopDir, "src/data/seed-data.json");

const sql = fs.readFileSync(seedSqlPath, "utf8");

function readSqlString(str, startIndex) {
  // startIndex points at opening '
  let i = startIndex + 1;
  let value = "";
  while (i < str.length) {
    if (str[i] === "'") {
      if (str[i + 1] === "'") {
        value += "'";
        i += 2;
        continue;
      }
      return { value, nextIndex: i + 1 };
    }
    value += str[i];
    i += 1;
  }
  throw new Error("Unterminated SQL string literal");
}

function parseValuesTuples(block) {
  const tuples = [];
  let i = 0;
  while (i < block.length) {
    if (block[i] !== "(") {
      i += 1;
      continue;
    }
    i += 1; // skip '('
    const fields = [];
    while (i < block.length) {
      while (i < block.length && /[\s,]/.test(block[i])) {
        i += 1;
      }
      if (block[i] === ")") {
        i += 1;
        break;
      }
      if (block[i] === "'") {
        const parsed = readSqlString(block, i);
        i = parsed.nextIndex;
        // Skip optional PostgreSQL type cast like ::jsonb
        if (block.slice(i, i + 7) === "::jsonb") {
          i += 7;
        }
        fields.push(parsed.value);
      } else {
        let token = "";
        while (i < block.length && block[i] !== "," && block[i] !== ")") {
          token += block[i];
          i += 1;
        }
        fields.push(Number(token.trim()));
      }
    }
    tuples.push(fields);
  }
  return tuples;
}

const questionsMatch = sql.match(
  /insert into public\.questions\s*\([^)]+\)\s*values([\s\S]*?)on conflict \(item_number\)/i
);
if (!questionsMatch) {
  throw new Error("Could not locate public.questions insert block in seed.sql");
}

const termsMatch = sql.match(
  /insert into public\.terms\s*\([^)]+\)\s*values([\s\S]*?)on conflict \(term\)/i
);
if (!termsMatch) {
  throw new Error("Could not locate public.terms insert block in seed.sql");
}

const questionTuples = parseValuesTuples(questionsMatch[1]);
const termTuples = parseValuesTuples(termsMatch[1]);

const questions = questionTuples.map(
  ([itemNumber, category, questionText, optionsJson, correctOptionIndex]) => {
    const options = JSON.parse(optionsJson);
    if (!Array.isArray(options) || options.length !== 4) {
      throw new Error(`Invalid options array for question #${itemNumber}`);
    }
    return {
      id: `q-${itemNumber}`,
      itemNumber,
      category,
      questionText,
      options,
      correctOptionIndex,
    };
  }
);

const terms = termTuples.map(([term, fullName, purpose], idx) => ({
  id: `t-${idx + 1}`,
  term,
  fullName,
  purpose,
}));

if (questions.length !== 185) {
  throw new Error(`Expected 185 questions, got ${questions.length}`);
}
if (terms.length !== 17) {
  throw new Error(`Expected 17 terms, got ${terms.length}`);
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(
  outPath,
  JSON.stringify({ questions, terms }, null, 2) + "\n",
  "utf8"
);

console.log(
  `Extracted ${questions.length} questions and ${terms.length} terms to ${path.relative(
    desktopDir,
    outPath
  )}`
);
