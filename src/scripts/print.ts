// Preserve the reader's disclosure state on print/cancel.
const openedForPrint = new Set<HTMLDetailsElement>();
let titleBeforePrint: string | undefined;
// About prints one section at a time: the one whose button was pressed, else the first (the CV).
let requestedPrintSection: string | undefined;

function hideOtherPrintSections() {
  const sections = [...document.querySelectorAll<HTMLElement>("[data-cv-section]")];
  if (sections.length < 2) return;
  const target = requestedPrintSection ?? sections[0]?.dataset.cvSection;
  for (const section of sections) {
    if (section.dataset.cvSection !== target) section.dataset.printHidden = "";
  }
}

function preparePrint() {
  hideOtherPrintSections();
  const printTitle = (
    document.querySelector<HTMLElement>(
      "[data-cv-section]:not([data-print-hidden]) [data-print-title]"
    ) ?? document.querySelector<HTMLElement>("[data-print-title]")
  )?.dataset.printTitle;
  if (printTitle && titleBeforePrint === undefined) {
    titleBeforePrint = document.title;
    document.title = printTitle;
  }
  document
    .querySelectorAll<HTMLDetailsElement>(".article-content details:not([open])")
    .forEach((details) => {
      openedForPrint.add(details);
      details.open = true;
    });
}

function restorePrint() {
  if (titleBeforePrint !== undefined) {
    document.title = titleBeforePrint;
    titleBeforePrint = undefined;
  }
  for (const details of openedForPrint) details.open = false;
  openedForPrint.clear();
  requestedPrintSection = undefined;
  document.querySelectorAll<HTMLElement>("[data-print-hidden]").forEach((section) => {
    delete section.dataset.printHidden;
  });
}

window.addEventListener("beforeprint", preparePrint);
window.addEventListener("afterprint", restorePrint);
document.addEventListener("astro:before-swap", restorePrint);
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLElement>("[data-print-page]");
  if (!button) return;
  requestedPrintSection = button.dataset.printSection;
  window.print();
});
