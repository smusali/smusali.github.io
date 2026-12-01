const desktopQuery = "(min-width: 48rem)";

function requireButton(root: ParentNode): HTMLButtonElement {
  const element = root.querySelector("[data-nav-toggle]");

  if (!(element instanceof HTMLButtonElement)) {
    throw new Error("Navigation toggle is missing.");
  }

  return element;
}

function requireList(root: ParentNode): HTMLElement {
  const element = root.querySelector("#site-nav");

  if (!(element instanceof HTMLElement)) {
    throw new Error("Navigation list is missing.");
  }

  return element;
}

function setupSiteNav(header: HTMLElement): void {
  const toggle = requireButton(header);
  const list = requireList(header);
  const desktop = window.matchMedia(desktopQuery);

  const setOpen = (open: boolean): void => {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    list.hidden = !open;
  };

  const sync = (): void => {
    if (desktop.matches) {
      list.hidden = false;
      toggle.setAttribute("aria-expanded", "false");
      return;
    }

    setOpen(toggle.getAttribute("aria-expanded") === "true");
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  header.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  for (const link of list.querySelectorAll("a")) {
    link.addEventListener("click", () => {
      if (!desktop.matches) {
        setOpen(false);
      }
    });
  }

  desktop.addEventListener("change", sync);
  sync();
}

function boot(): void {
  const header = document.querySelector("[data-site-header]");

  if (!(header instanceof HTMLElement)) {
    throw new Error("Site header is missing.");
  }

  if (header.dataset.navReady === "true") {
    return;
  }

  header.dataset.navReady = "true";
  setupSiteNav(header);
}

boot();
