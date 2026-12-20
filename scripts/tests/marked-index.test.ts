import assert from "node:assert/strict";
import test from "node:test";

import {
  GENERATED_INDEX_END,
  GENERATED_INDEX_START,
  replaceGeneratedIndexBlock,
} from "../lib/utils/marked-index.ts";

test("replaceGeneratedIndexBlock changes only content between markers", () => {
  const before = `# Index\n\nAuthored prose.\n\n${GENERATED_INDEX_START}\nold links\n${GENERATED_INDEX_END}\n\n## Connected To\n\nMore authored prose.\n`;
  const updated = replaceGeneratedIndexBlock(before, "new links");

  assert.equal(
    updated,
    `# Index\n\nAuthored prose.\n\n${GENERATED_INDEX_START}\n\nnew links\n\n${GENERATED_INDEX_END}\n\n## Connected To\n\nMore authored prose.\n`,
  );
  assert.equal(
    replaceGeneratedIndexBlock(updated, "new links"),
    updated,
    "repeated generation should be stable",
  );
});

test("replaceGeneratedIndexBlock rejects missing, duplicate, and reversed markers", () => {
  assert.throws(() => replaceGeneratedIndexBlock("# No markers", "links"));
  assert.throws(() =>
    replaceGeneratedIndexBlock(
      `${GENERATED_INDEX_START}\n${GENERATED_INDEX_START}\n${GENERATED_INDEX_END}`,
      "links",
    ),
  );
  assert.throws(() =>
    replaceGeneratedIndexBlock(
      `${GENERATED_INDEX_END}\n${GENERATED_INDEX_START}`,
      "links",
    ),
  );
});
