const PROJECTS_URL = "content/projects.json";
const INITIAL_LIMIT = 10;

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

function formatWorkType(workType) {
  if (Array.isArray(workType)) return workType.filter(hasContent).join(" · ");
  return hasContent(workType) ? String(workType).trim() : "";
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
  const workTypeLabel = formatWorkType(project.workType);
  const sublineParts = [project.client, project.projectType].filter(hasContent);
  const meta = [
    hasContent(workTypeLabel) ? `<p class="work-card-type">${escapeHtml(workTypeLabel)}</p>` : "",
    hasContent(project.year) ? `<span class="project-year">${escapeHtml(project.year)}</span>` : "",
  ].filter(Boolean).join("");
  const subline = sublineParts.length ? `<p>${escapeHtml(sublineParts.join(" — "))}</p>` : "";
  const href = hasContent(project.link) ? project.link : "contact.html";
  const isExternal = /^https?:\/\//i.test(href);
  const linkAttrs = isExternal ? `href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"` : `href="${escapeHtml(href)}"`;

  return `
    <a class="work-card" ${linkAttrs}>
      <div class="work-card-visual">
        <img class="work-card-image" src="${escapeHtml(project.image)}" alt="${escapeHtml(project.alt || project.title)}" />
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
  const rowHeight = parseFloat(styles.getPropertyValue("grid-auto-rows")) || 10;
  const rowGap = parseFloat(styles.getPropertyValue("row-gap")) || 0;

  grid.querySelectorAll(".work-card").forEach((card) => {
    const img = card.querySelector(".work-card-image");
    if (!img) return;
    if (img.naturalWidth && img.naturalHeight) {
      card.classList.toggle("is-landscape", (img.naturalWidth / img.naturalHeight) > 1.18);
    }
    card.style.gridRowEnd = "auto";
    const visual = card.querySelector(".work-card-visual");
    const contentHeight = visual ? visual.getBoundingClientRect().height : 0;
    if (contentHeight > 0) {
      const rowSpan = Math.ceil((contentHeight + rowGap) / (rowHeight + rowGap));
      card.style.gridRowEnd = `span ${rowSpan}`;
    } else {
      card.style.gridRowEnd = "span 18";
    }
  });
}
function initMasonryObserver(grid) {
  if (!grid) return;
  const update = () => layoutMasonryGrid(grid);

  if (typeof ResizeObserver !== "undefined") {
    if (grid._ro) grid._ro.disconnect();
    grid._ro = new ResizeObserver(update);
    grid.querySelectorAll(".work-card-visual").forEach((el) => grid._ro.observe(el));
  }

  grid.querySelectorAll(".work-card-image").forEach((img) => {
    if (img.complete) update();
    else img.addEventListener("load", update, { once: true });
  });

  if (!grid.dataset.masonryBound) {
    grid.dataset.masonryBound = "true";
    window.addEventListener("resize", update);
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

async function loadProjects() {
  const response = await fetch(PROJECTS_URL);
  if (!response.ok) throw new Error("Projects could not be loaded");
  const data = await response.json();
  return Array.isArray(data.projects) ? data.projects : [];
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
      if (hasMore) showMoreBtn.textContent = `Show More (${filtered.length - INITIAL_LIMIT})`;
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
  if (!document.getElementById("featured-projects") && !document.getElementById("projects-grid") && !document.getElementById("work-grid")) return;
  try {
    const projects = await loadProjects();
    renderFeaturedProjects(projects);
    setupWorksPage(projects);
  } catch (error) {
    console.error(error);
  }
}

init();
