const PROJECTS_URL = "content/projects.json";
const SITE_URL = "content/site.json";
const INITIAL_LIMIT = 12;

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function hasContent(value) {
  if (Array.isArray(value)) return value.length > 0;
  return Boolean(value && String(value).trim());
}

function formatList(value) {
  if (Array.isArray(value)) return value.filter(hasContent).join(" · ");
  return hasContent(value) ? String(value).trim() : "";
}

function getWorkTypes(project) {
  if (Array.isArray(project.workType)) return project.workType.filter(hasContent).map((t) => String(t).trim());
  return hasContent(project.workType) ? [String(project.workType).trim()] : [];
}

function getProjectTypes(project) {
  if (Array.isArray(project.projectType)) return project.projectType.filter(hasContent).map((t) => String(t).trim());
  return hasContent(project.projectType) ? [String(project.projectType).trim()] : [];
}

function getProjectCategories(project) {
  const seen = new Set();
  const list = [];
  for (const cat of [...getWorkTypes(project), ...getProjectTypes(project)]) {
    if (!seen.has(cat)) { seen.add(cat); list.push(cat); }
  }
  return list;
}

function createProjectCard(project) {
  const workTypeLabel = formatList(project.workType);
  const sublineText = hasContent(project.description)
    ? String(project.description).trim()
    : formatList(project.projectType);

  const meta = [
    hasContent(workTypeLabel) ? `<p class="work-card-type">${escapeHtml(workTypeLabel)}</p>` : "",
    hasContent(project.year) ? `<span class="project-year">${escapeHtml(project.year)}</span>` : "",
  ].filter(Boolean).join("");

  const subline = hasContent(sublineText) ? `<p>${escapeHtml(sublineText)}</p>` : "";
  const imgSrc = project.thumbnail || project.media || project.image || "";
  const href = hasContent(project.link) ? project.link : "contact.html";
  const isExternal = /^https?:\/\//i.test(href);
  const linkAttrs = isExternal ? `href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"` : `href="${escapeHtml(href)}"`;

  return `
    <a class="work-card" ${linkAttrs}>
      <div class="work-card-visual">
        <img class="work-card-image" src="${escapeHtml(imgSrc)}" alt="${escapeHtml(project.alt || project.title)}" />
        ${meta}
        <div class="work-card-info">
          <h3>${escapeHtml(project.title)}</h3>
          ${subline}
        </div>
      </div>
    </a>
  `;
}

function layoutMasonryGrid(grid) {
  if (!grid) return;
  const styles = window.getComputedStyle(grid);
  const rowHeight = parseFloat(styles.getPropertyValue("grid-auto-rows")) || 8;
  const rowGap = parseFloat(styles.getPropertyValue("row-gap")) || 0;

  grid.querySelectorAll(".work-card").forEach((card) => {
    const img = card.querySelector(".work-card-image");
    if (!img) return;
    if (img.naturalWidth && img.naturalHeight) {
      card.classList.toggle("is-landscape", (img.naturalWidth / img.naturalHeight) > 1.18);
    }
    const visual = card.querySelector(".work-card-visual");
    const contentHeight = visual ? visual.offsetHeight : 0;
    if (contentHeight > 20) {
      const rowSpan = Math.ceil((contentHeight + rowGap) / (rowHeight + rowGap));
      card.style.gridRowEnd = `span ${rowSpan}`;
    }
  });
}

function initMasonryObserver(grid) {
  if (!grid) return;
  const update = () => layoutMasonryGrid(grid);

  if (typeof ResizeObserver !== "undefined") {
    if (grid._ro) grid._ro.disconnect();
    grid._ro = new ResizeObserver(update);
    grid.querySelectorAll(".work-card-image, .work-card-visual").forEach((el) => grid._ro.observe(el));
  }

  grid.querySelectorAll(".work-card-image").forEach((img) => {
    if (img.complete) update();
    else img.addEventListener("load", update, { once: true });
  });

  if (!grid.dataset.masonryBound) {
    grid.dataset.masonryBound = "true";
    window.addEventListener("resize", update);
    window.addEventListener("load", update);
  }
  update();
}
function setupNavigation() {
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (!toggle || !nav) return;
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  window.addEventListener("keydown", (event) => { if (event.key === "Escape") setOpen(false); });
}

async function loadJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url}`);
  return response.json();
}

function applySiteContent(site) {
  if (!site) return;

  const homeTitle = document.getElementById("home-title");
  if (homeTitle && hasContent(site.homeTitle)) homeTitle.innerHTML = site.homeTitle;

  const homeIntro = document.getElementById("home-intro");
  if (homeIntro && hasContent(site.homeIntro)) homeIntro.textContent = site.homeIntro;

  const aboutText = document.getElementById("about-text");
  if (aboutText && Array.isArray(site.aboutText) && site.aboutText.length) {
    aboutText.innerHTML = site.aboutText.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
  }

  const servicesList = document.getElementById("services-list");
  if (servicesList && Array.isArray(site.services) && site.services.length) {
    servicesList.innerHTML = site.services.map((s) => `<li>${escapeHtml(s)}</li>`).join("");
  }

  const approachEl = document.getElementById("studio-approach");
  if (approachEl && hasContent(site.approach)) approachEl.textContent = site.approach;

  const imprintEl = document.getElementById("legal-imprint");
  if (imprintEl && hasContent(site.imprint)) imprintEl.innerHTML = site.imprint;

  const privacyEl = document.getElementById("legal-privacy");
  if (privacyEl && hasContent(site.privacy)) privacyEl.innerHTML = site.privacy;
}

function renderFeaturedProjects(projects) {
  const container = document.getElementById("featured-projects");
  if (!container) return;
  const featured = projects.filter((project) => project.featured).slice(0, 6);
  const items = featured.length ? featured : projects.slice(0, 6);
  container.innerHTML = items.map(createProjectCard).join("");
}

function setupWorksPage(projects) {
  const grid = document.getElementById("projects-grid") || document.getElementById("work-grid");
  const filterBar = document.getElementById("project-filters") || document.getElementById("work-filters");
  const emptyState = document.getElementById("no-projects");
  const showMoreWrap = document.getElementById("show-more-wrap");
  const showMoreBtn = document.getElementById("show-more-button") || document.getElementById("show-more-btn");
  if (!grid || !filterBar) return;

  const categories = ["All"];
  for (const project of projects) {
    for (const cat of getProjectCategories(project)) {
      if (!categories.includes(cat)) categories.push(cat);
    }
  }

  let activeFilters = new Set();
  let isExpanded = false;

  const updateFilterButtons = () => {
    filterBar.querySelectorAll(".filter-button").forEach((btn) => {
      const cat = btn.dataset.category || btn.dataset.filter;
      const active = (cat === "All" || cat === "all") ? activeFilters.size === 0 : activeFilters.has(cat);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  };

  const render = () => {
    const filtered = activeFilters.size === 0
      ? projects
      : projects.filter((project) => {
          const projectCats = getProjectCategories(project);
          return [...activeFilters].every((selected) => projectCats.includes(selected));
        });

    const visibleItems = isExpanded ? filtered : filtered.slice(0, INITIAL_LIMIT);
    grid.innerHTML = visibleItems.map(createProjectCard).join("");
    initMasonryObserver(grid);

    if (emptyState) emptyState.hidden = filtered.length !== 0;
    if (showMoreWrap && showMoreBtn) {
      const hasMore = !isExpanded && filtered.length > INITIAL_LIMIT;
      showMoreWrap.hidden = !hasMore;
      showMoreBtn.textContent = "Show More";
    }
  };

  if (showMoreBtn) {
    showMoreBtn.addEventListener("click", () => { isExpanded = true; render(); });
  }

  filterBar.innerHTML = categories
    .map((category) => `<button class="filter-button${category === "All" ? " is-active" : ""}" type="button" data-category="${escapeHtml(category)}" aria-pressed="${category === "All"}">${escapeHtml(category)}</button>`)
    .join("");

  filterBar.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-button");
    if (!button) return;
    const category = button.dataset.category || button.dataset.filter;
    isExpanded = false;
    if (category === "All" || category === "all") activeFilters.clear();
    else if (activeFilters.has(category)) activeFilters.delete(category);
    else activeFilters.add(category);
    updateFilterButtons();
    render();
  });

  render();
}

async function init() {
  setupNavigation();

  loadJson(SITE_URL)
    .then(applySiteContent)
    .catch((err) => console.error(err));

  if (!document.getElementById("featured-projects") && !document.getElementById("projects-grid") && !document.getElementById("work-grid")) return;
  try {
    const data = await loadJson(PROJECTS_URL);
    const projects = Array.isArray(data.projects) ? data.projects : [];
    renderFeaturedProjects(projects);
    setupWorksPage(projects);
  } catch (error) {
    console.error(error);
  }
}

init();
