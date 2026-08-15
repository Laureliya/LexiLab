import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { libraryTerms } from "../src/data/librarySeed.ts";
import { libraryTexts } from "../src/data/textsSeed.ts";
const known = new Set(libraryTerms.map((x) => x.term.toLowerCase()));
const missing = [
  ...new Set(
    libraryTexts
      .flatMap((x) => x.targetTerms)
      .filter((x) => !known.has(x.toLowerCase())),
  ),
];
if (missing.length)
  throw new Error(`Seed aborted. Missing targetTerms: ${missing.join(", ")}`);
const counts = Object.fromEntries(
  ["A1", "A2", "B1", "B2", "C1", "C2"].map((level) => [
    level,
    libraryTerms.filter((term) => term.level === level).length,
  ]),
);
if (
  libraryTerms.length !== 240 ||
  Object.values(counts).some((count) => count !== 40)
)
  throw new Error(`Expected 40 terms per level, got ${JSON.stringify(counts)}`);
console.log(
  `Seed validation passed: ${libraryTerms.length} terms, ${libraryTexts.length} texts, ${JSON.stringify(counts)}`,
);
if (process.argv.includes("--validate-only")) process.exit(0);
const projectId =
  process.env.GOOGLE_CLOUD_PROJECT || process.env.FIREBASE_PROJECT_ID;
if (!projectId)
  throw new Error(
    "Set GOOGLE_CLOUD_PROJECT or FIREBASE_PROJECT_ID before seeding.",
  );
initializeApp({ credential: applicationDefault(), projectId });
const db = getFirestore();
async function upsert(
  collectionName: string,
  items: readonly { id: string }[],
) {
  for (let start = 0; start < items.length; start += 400) {
    const batch = db.batch();
    for (const item of items.slice(start, start + 400)) {
      const { id, ...data } = item;
      batch.set(db.collection(collectionName).doc(id), data, { merge: false });
    }
    await batch.commit();
  }
  console.log(`${collectionName}: ${items.length} documents upserted`);
}
await upsert("libraryTerms", libraryTerms);
await upsert("libraryTexts", libraryTexts);
console.log(
  "Firebase seed complete. Re-running is safe: stable IDs are overwritten, never duplicated.",
);
