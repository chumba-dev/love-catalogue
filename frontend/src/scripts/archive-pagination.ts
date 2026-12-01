import "../styles/archive-pagination.css";

const grids = document.querySelectorAll<HTMLElement>("[data-paginated-grid]");

grids.forEach((grid) => {
  const cards = Array.from(grid.children).filter(
    (element): element is HTMLElement => element instanceof HTMLElement,
  );
  const pageSize = Math.max(1, Number(grid.dataset.pageSize) || 9);
  const pageCount = Math.ceil(cards.length / pageSize);

  if (pageCount <= 1) return;

  let currentPage = 1;

  const nav = document.createElement("nav");
  nav.className = "archive-pagination";
  nav.setAttribute("aria-label", "Article pages");

  const summary = document.createElement("p");
  summary.className = "archive-pagination-summary";
  summary.setAttribute("aria-live", "polite");

  const controls = document.createElement("div");
  controls.className = "archive-pagination-controls";

  const previous = document.createElement("button");
  previous.type = "button";
  previous.className = "archive-page-button archive-page-direction";
  previous.textContent = "Previous";
  previous.setAttribute("aria-label", "Go to previous page");

  const next = document.createElement("button");
  next.type = "button";
  next.className = "archive-page-button archive-page-direction";
  next.textContent = "Next";
  next.setAttribute("aria-label", "Go to next page");

  const numberButtons: HTMLButtonElement[] = [];

  function showPage(page: number) {
    currentPage = Math.min(pageCount, Math.max(1, page));
    const firstIndex = (currentPage - 1) * pageSize;
    const lastIndex = Math.min(firstIndex + pageSize, cards.length);

    cards.forEach((card, index) => {
      card.hidden = index < firstIndex || index >= lastIndex;
    });

    summary.textContent = `Showing ${firstIndex + 1}–${lastIndex} of ${cards.length} articles`;
    previous.disabled = currentPage === 1;
    next.disabled = currentPage === pageCount;

    numberButtons.forEach((button, index) => {
      if (index + 1 === currentPage) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });
  }

  for (let page = 1; page <= pageCount; page += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "archive-page-button";
    button.textContent = String(page);
    button.setAttribute("aria-label", `Go to page ${page}`);
    button.addEventListener("click", () => showPage(page));
    numberButtons.push(button);
    controls.append(button);
  }

  previous.addEventListener("click", () => showPage(currentPage - 1));
  next.addEventListener("click", () => showPage(currentPage + 1));

  controls.prepend(previous);
  controls.append(next);
  nav.append(summary, controls);
  grid.insertAdjacentElement("afterend", nav);
  showPage(1);
});
