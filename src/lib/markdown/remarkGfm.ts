import remarkGfm from "remark-gfm";

// GFM for every Markdown pipeline on the site, with single-tilde strikethrough off.
// Ranges such as "13~20, 26~27쪽" are ordinary text here; `~~text~~` still strikes through.
// Pass `gfm: false` next to this plugin so Astro does not add its own default remark-gfm.
export const remarkGfmPlugin: [typeof remarkGfm, { singleTilde: boolean }] = [
  remarkGfm,
  { singleTilde: false }
];
