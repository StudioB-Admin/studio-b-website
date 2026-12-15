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

  function getProjectCategories(project) {
    if (Array.isArray(project.category)) return project.category.map(c => String(c || "").trim()).filter(Boolean);
    if (typeof project.category === "string" && project.category.trim()) return [project.category.trim()];
    return [];
  }

  function projectVisual(project) {
    const source = project.mediaType === "image" ? project.media : (project.thumbnail || project.media);
    const media = source ? `<img class="work-card-image" src="${escapeHtml(source)}" alt="${escapeHtml(project.title)}" loading="lazy" />` : "";
    const categoryLabel = getProjectCategories(project).join(" · ");
    return `<div class="work-card-visual">${media}<p class="work-card-type">${escapeHtml(categoryLabel)}</p><p class="project-year">${escapeHtml(project.year)}</p></div>`;
  }

  function projectCard(project) {
    const href = project.link && project.link.trim() ? escapeHtml(project.link) : "#";
    const tag = project.link && project.link.trim() ? "a" : "article";
    const target = project.link && /^https?:\/\//.test(project.link) ? ' target="_blank" rel="noopener noreferrer"' : "";
    const visual = projectVisual(project);
    const content = `${visual}<div class="work-card-info"><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(project.description)}</p></div>`;
    return tag === "a" ? `<a class="work-card" href="${href}"${target}>${content}</a>` : `<article class="work-card">${content}</article>`;
  }

  function renderFeatured(projects) {
    const target = $("#featured-projects");
    if (!target) return;
    target.innerHTML = projects.filter(project => project.featured).slice(0, 3).map(projectCard).join("");
  }

  function renderWorks(projects, siteCategories = []) {
    const grid = $("#projects-grid");
    const filters = $("#project-filters");
    const empty = $("#no-projects");
    if (!grid || !filters) return;

    const cleanSaved = Array.isArray(siteCategories)
      ? siteCategories.map(c => String(c || "").trim()).filter(Boolean)
      : [];

    const sourceList = cleanSaved.length > 0 ? cleanSaved : projects.flatMap(getProjectCategories);

    const uniqueMap = new Map();
    sourceList.forEach(cat => {
      const clean = String(cat || "").trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (!uniqueMap.has(key)) uniqueMap.set(key, clean);
    });
    const categories = [...uniqueMap.values()];

    filters.innerHTML = `<button class="filter-button is-active" data-filter="all">All</button>` +
      categories.map(category => `<button class="filter-button" data-filter="${escapeHtml(category)}">${escapeHtml(category)}</button>`).join("");

    const draw = category => {
      const targetKey = category.toLowerCase();
      const showing = category === "all"
        ? projects
        : projects.filter(project => getProjectCategories(project).some(c => c.toLowerCase() === targetKey));
      grid.innerHTML = showing.map(projectCard).join("");
      empty.hidden = showing.length > 0;
    };
    draw("all");

    filters.onclick = event => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      filters.querySelectorAll(".filter-button").forEach(item => item.classList.toggle("is-active", item === button));
      draw(button.dataset.filter);
    };
  }

  Promise.all([
    fetch("content/site.json").then(response => response.ok ? response.json() : Promise.reject(response)),
    fetch("content/projects.json").then(response => response.ok ? response.json() : Promise.reject(response)),
    fetch("content/categories.json").then(response => response.ok ? response.json() : { items: [] }).catch(() => ({ items: [] }))
  ]).then(([site, projectData, categoryData]) => {
    applySiteContent(site);
    const projects = Array.isArray(projectData.projects) ? projectData.projects : [];
    const savedCategories = (Array.isArray(categoryData.items) && categoryData.items.length > 0)
      ? categoryData.items
      : (site.categories || []);
    renderFeatured(projects);
    renderWorks(projects, savedCategories);
  }).catch(() => {
    const grid = $("#projects-grid");
    if (grid) grid.innerHTML = '<p class="no-projects">Projects could not be loaded. Please open the site via a local web server or live deployment.</p>';
  });
})();
