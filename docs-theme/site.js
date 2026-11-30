// Eris docs: adds a search field and the GitHub and npm links to the header, and
// turns the top of the home page into a banner. The theme renders pages from
// Markdown and drops custom HTML, so the home page layout is built here.
// Loaded on every page after the clean-jsdoc-theme scripts (jsdoc.json → customJsFile).
/* global document, location, navigator */
(function () {
  "use strict";

  // Home page: wrap the title, the lead paragraph and the links in a banner
  const home = document.querySelector("header a[href]");
  const homePath = home ? new URL(home.href, location.href).pathname.replace(/\/?$/, "/") : "/";
  if (location.pathname.replace(/index\.html$/, "") === homePath) {
    document.documentElement.classList.add("eris-home");
    const main = document.querySelector("main");
    const titleRow = main && main.querySelector("h1") && main.querySelector("h1").parentElement;
    const lead = titleRow && titleRow.nextElementSibling;
    const actions = lead && lead.nextElementSibling;
    if (titleRow && lead && actions && actions.tagName === "P") {
      const hero = document.createElement("div");
      hero.className = "eris-hero";
      const apple = document.createElement("div");
      apple.className = "eris-hero-apple";
      apple.setAttribute("aria-hidden", "true");
      const kicker = document.createElement("p");
      kicker.className = "eris-hero-kicker";
      kicker.textContent = "Discord API v10 · Node.js 10.4+";
      titleRow.parentNode.insertBefore(hero, titleRow);
      hero.appendChild(apple);
      hero.appendChild(kicker);
      hero.appendChild(titleRow);
      hero.appendChild(lead);
      hero.appendChild(actions);
      lead.className += " eris-hero-lead";
      actions.className += " eris-actions";
      Array.prototype.forEach.call(actions.querySelectorAll("a"), function (a, i) {
        a.className = "eris-btn" + (i === 0 ? " eris-btn-primary" : "");
      });
    }
  }

  const palette = document.querySelector("header [data-island=\"cmdk\"]");
  if (!palette || document.querySelector(".eris-search")) {
    return;
  }

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || "");
  const search = document.createElement("button");
  search.type = "button";
  search.className = "eris-search";
  search.setAttribute("aria-label", "Search the docs");
  search.innerHTML = "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/></svg>"
    + "<span>Search the docs</span><kbd>" + (isMac ? "⌘" : "Ctrl") + " K</kbd>";
  // The theme's palette button opens the search dialog
  search.addEventListener("click", function () {
    const button = palette.querySelector("button");
    if (button) {
      button.click();
    }
  });
  palette.parentNode.insertBefore(search, palette);

  const links = [
    {
      href: "https://github.com/ZyGout/eris",
      label: "GitHub",
      svg: "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.29-1.69-1.29-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z\"/></svg>",
    },
    {
      href: "https://www.npmjs.com/package/@zygout/eris",
      label: "npm",
      svg: "<svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M1.76 0C.79 0 0 .79 0 1.76v20.48C0 23.21.79 24 1.76 24h20.48c.97 0 1.76-.79 1.76-1.76V1.76C24 .79 23.21 0 22.24 0zM5.13 5.32l13.84.02-.01 13.84H15.5l.01-10.39h-3.46l-.01 10.38H5.11z\"/></svg>",
    },
  ];
  const controls = palette.parentNode;
  links.forEach(function (link) {
    const a = document.createElement("a");
    a.className = "eris-header-link";
    a.href = link.href;
    a.target = "_blank";
    a.rel = "noopener";
    a.title = link.label;
    a.setAttribute("aria-label", link.label);
    a.innerHTML = link.svg;
    controls.appendChild(a);
  });
})();
