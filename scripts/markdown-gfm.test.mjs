import assert from "node:assert/strict";
import test from "node:test";
import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { remarkGfmPlugin } from "../src/lib/markdown/remarkGfm.ts";

const processor = await createMarkdownProcessor({
  syntaxHighlight: false,
  gfm: false,
  remarkPlugins: [remarkGfmPlugin]
});
const render = async (markdown) => (await processor.render(markdown)).code;

test("keeps single tildes in ranges as literal text", async () => {
  const html = await render("*강의 13~20, 26~27쪽*\n\n1~51쪽, 교재 5.1~5.3절");
  assert.doesNotMatch(html, /<del>/);
  assert.match(html, /13~20, 26~27쪽/);
  assert.match(html, /1~51쪽, 교재 5\.1~5\.3절/);
});

test("still renders double-tilde strikethrough and the rest of GFM", async () => {
  assert.match(await render("~~이상연금~~ 기초연금"), /<del>이상연금<\/del> 기초연금/);
  assert.match(await render("| a | b |\n|---|---|\n| 1 | 2 |"), /<table>/);
  assert.match(await render("- [x] done"), /type="checkbox"/);
  assert.match(await render("https://example.com/"), /<a href="https:\/\/example\.com\/">/);
});
