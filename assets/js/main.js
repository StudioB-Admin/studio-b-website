(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const escapeHtml = (value = "") => String(value).replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);

  document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });

  const menu = $(".menu-toggle");
  const nav = $(".site-nav");
  if (menu && nav) {
    menu.addEventListener("click", () => {
      const isOpen = menu.getAttribute("aria-expanded") === "true";
      menu.setAttribute("aria-expanded", String(!isOpen));
      nav.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      menu.setAttribute("aria-expanded", "false"); nav.classList.remove("is-open"); document.body.classList.remove("menu-open");
    }));
  }

  function applySiteContent(site) {
    const homeTitle = $("#home-title");
    const homeIntro = $("#home-intro");
    const aboutText = $("#about-text");
    const services = $("#about-services");
    const approach = $("#about-approach");
    const email = $("#contact-email");
    const location = $("#contact-location");
    if (homeTitle && site.homeTitle) homeTitle.innerHTML = site.homeTitle;
    if (homeIntro && site.homeIntro) homeIntro.textContent = site.homeIntro;
    if (aboutText && Array.isArray(site.aboutText)) aboutText.innerHTML = site.aboutText.map(text => `<p>${escapeHtml(text)}</p>`).join("");
    if (services && Array.isArray(site.services)) services.innerHTML = site.services.map(service => `<li>${escapeHtml(service)}</li>`).join("");
    if (approach && site.approach) approach.textContent = site.approach;
    if (email && site.email) { email.textContent = site.email; email.href = `mailto:${site.email}`; }
    if (location && site.location) location.innerHTML = escapeHtml(site.location).replace(/\n/g, "<br />");
    document.querySelectorAll('.site-footer a[href^="mailto:"]').forEach(link => { if (site.email) { link.href = `mailto:${site.email}`; link.textContent = site.email; } });
    const imprint = $("#legal-imprint");
    const privacy = $("#legal-privacy");
    if (imprint && site.imprint) imprint.innerHTML = site.imprint;
    if (privacy && site.privacy) privacy.innerHTML = site.privacy;
  }

  function toCategoryArray(field) {
    if (Array.isArray(field)) return field.map(c => String(c || "").trim()).filter(Boolean);
    if (typeof field === "string" && field.trim()) return [field.trim()];
    return [];
  }

  function getWorkTypes(project) {
    const list = toCategoryArray(project.workType);
    return list.length > 0 ? list : toCategoryArray(project.category);
  }

  function getProjectTypes(project) {
    return toCategoryArray(project.projectType);
  }

  function getAllProjectCategories(project) {
    const combined = [
      ...getWorkTypes(project),
      ...getProjectTypes(project)
    ];
    const uniqueMap = new Map();
    combined.forEach(cat => {
      const key = cat.toLowerCase();
      if (!uniqueMap.has(key)) uniqueMap.set(key, cat);
    });
    return [...uniqueMap.values()];
  }

  function projectVisual(project) {
    const source = project.mediaType === "image" ? project.media : (project.thumbnail || project.media);
    const media = source ? `<img class="work-card-image" src="${escapeHtml(source)}" alt="${escapeHtml(project.title)}" loading="lazy" />` : "";
    const workTypeLabel = getWorkTypes(project).join(" · ");
    return `<div class="work-card-visual">${media}<p class="work-card-type">${escapeHtml(workTypeLabel)}</p><p class="project-year">${escapeHtml(project.year)}</p></div>`;
  }

  function projectCard(project) {
    const href = project.link && project.link.trim() ? escapeHtml(project.link) : "#";
    const tag = project.link && project.link.trim() ? "a" : "article";
    const target = project.link && /^https?:\/\//.test(project.link) ? ' target="_blank" rel="noopener noreferrer"' : "";
    const visual = projectVisual(project);
    const projectTypeLabel = getProjectTypes(project).join(" · ");
    const subline = projectTypeLabel ? `<p>${escapeHtml(projectTypeLabel)}</p>` : "";
    const content = `${visual}<div class="work-card-info"><h3>${escapeHtml(project.title)}</h3>${subline}</div>`;
    return tag === "a" ? `<a class="work-card" href="${href}"${target}>${content}</a>` : `<article class="work-card">${content}</article>`;
  }

  function renderFeatured(projects) {
    const target = $("#featured-projects");
    if (!target) return;
    target.innerHTML = projects.filter(project => project.featured).slice(0, 3).map(projectCard).join("");
  }

  function renderWorks(projects) {
    const grid = $("#projects-grid");
    const filters = $("#project-filters");
    const empty = $("#no-projects");
    const showMoreWrap = $("#show-more-wrap");
    const showMoreBtn = $("#show-more-button");
    if (!grid || !filters) return;

    const INITIAL_LIMIT = 10;
    let isExpanded = false;

    const uniqueMap = new Map();
    projects.flatMap(getAllProjectCategories).forEach(cat => {
      const clean = String(cat || "").trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (!uniqueMap.has(key)) uniqueMap.set(key, clean);
    });
    const categories = [...uniqueMap.values()];

    filters.innerHTML = `<button class="filter-button is-active" data-filter="all" aria-pressed="true">All</button>` +
      categories.map(category => `<button class="filter-button" data-filter="${escapeHtml(category)}" aria-pressed="false">${escapeHtml(category)}</button>`).join("");

    const selectedFilters = new Set();

    const syncButtons = () => {
      const allBtn = filters.querySelector('[data-filter="all"]');
      if (allBtn) {
        const isAll = selectedFilters.size === 0;
        allBtn.classList.toggle("is-active", isAll);
        allBtn.setAttribute("aria-pressed", String(isAll));
      }
      filters.querySelectorAll('.filter-button:not([data-filter="all"])').forEach(btn => {
        const active = selectedFilters.has(btn.dataset.filter.toLowerCase());
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    };

    const draw = () => {
      const matching = selectedFilters.size === 0
        ? projects
        : projects.filter(project => {
            const projCats = getAllProjectCategories(project).map(c => c.toLowerCase());
            return [...selectedFilters].every(activeKey => projCats.includes(activeKey));
          });

      const visible = isExpanded ? matching : matching.slice(0, INITIAL_LIMIT);
      grid.innerHTML = visible.map(projectCard).join("");
      empty.hidden = matching.length > 0;

      if (showMoreWrap) {
        showMoreWrap.hidden = isExpanded || matching.length <= INITIAL_LIMIT;
      }
    };

    draw();

    if (showMoreBtn) {
      showMoreBtn.onclick = () => {
        isExpanded = true;
        draw();
      };
    }

    filters.onclick = event => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      const value = button.dataset.filter;
      if (value === "all") {
        selectedFilters.clear();
      } else {
        const key = value.toLowerCase();
        if (selectedFilters.has(key)) {
          selectedFilters.delete(key);
        } else {
          selectedFilters.add(key);
        }
      }
      isExpanded = false;
      syncButtons();
      draw();
    };
  }

  Promise.all([
    fetch("content/site.json").then(response => response.ok ? response.json() : Promise.reject(response)),
    fetch("content/projects.json").then(response => response.ok ? response.json() : Promise.reject(response))
  ]).then(([site, projectData]) => {
    applySiteContent(site);
    const projects = Array.isArray(projectData.projects) ? projectData.projects : [];
    renderFeatured(projects);
    renderWorks(projects);
  }).catch(() => {
    const grid = $("#projects-grid");
    if (grid) grid.innerHTML = '<p class="no-projects">Projects could not be loaded. Please open the site via a local web server or live deployment.</p>';
  });
})();
