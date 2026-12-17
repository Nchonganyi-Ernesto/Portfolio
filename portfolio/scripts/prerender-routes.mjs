/**
 * Build-Time Static HTML Prerenderer (Zero-Dependency SSG for Vite + Netlify)
 * ---------------------------------------------------------------------------
 * Runs automatically right after `vite build` to inject real, semantic HTML
 * and per-route SEO metadata (<title>, <meta name="description">,
 * <link rel="canonical">, Open Graph, and Twitter tags) into every public
 * route in `dist/`:
 *   - / (dist/index.html)
 *   - /work (dist/work/index.html)
 *   - /service (dist/service/index.html)
 *   - /contact (dist/contact/index.html)
 *   - /project/:id (dist/project/<id>/index.html)
 *
 * Non-JS fetchers (AI link readers, social crawlers, first-wave search bots)
 * receive complete, readable portfolio content immediately, while React
 * cleanly mounts the full interactive application on load.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { projectsMeta } from '../src/data/projectsMeta.js';
import { ROUTE_SEO, getProjectSeo, getCanonicalUrl } from '../src/data/seoConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

const SERVICES = [
  {
    title: 'Web Design & Dev',
    description:
      'Designing and developing high-performance, pixel-perfect web applications, modern landing pages, and responsive frontend architectures with production-grade UI/UX.',
  },
  {
    title: 'Motions & Animations',
    description:
      'Crafting fluid micro-interactions, smooth scroll physics, and engaging interactive animation flows that elevate user engagement, conversion, and brand delight.',
  },
  {
    title: 'Deployment & Cloud Management',
    description:
      'Configuring automated CI/CD pipelines, cloud databases (Supabase, Firebase, PostgreSQL), serverless cloud integrations, and domain infrastructure management.',
  },
  {
    title: 'Branding',
    description:
      'Developing cohesive digital design systems, typographic hierarchies, custom color palettes, and memorable visual product identities for modern web ventures.',
  },
];

const EXPERIENCE = [
  {
    title: 'Freelance Web Developer',
    role: 'Independent Frontend Developer & UI/UX',
    period: 'Sep 2025 - Now',
    description:
      'Delivering modern, responsive web applications, custom design systems, and client solutions.',
  },
  {
    title: 'Kwata Technologies',
    role: 'Junior Developer Intern · Buea, Cameroon',
    period: 'Jul 2025 - Sep 2025',
    description:
      'Worked directly with the CTO implementing production frontend features and integrating company products.',
  },
  {
    title: 'Modern Stack & Cloud Mastery',
    role: 'React, Supabase, Firebase & Cloud Deployment',
    period: 'Sep 2024 - Jun 2025',
    description:
      'Intensive self-directed specialization in React, full-stack BaaS (Supabase, Firebase, PostgreSQL), CI/CD pipelines, and cloud management.',
  },
  {
    title: 'Jongo Hub',
    role: 'Frontend Developer Intern · Buea, Cameroon',
    period: 'Jul 2024 - Sep 2024',
    description:
      'Collaborated on enterprise web interfaces (JongoERP) and responsive client layouts in a fast-paced tech hub.',
  },
  {
    title: 'Web Development Foundations',
    role: 'HTML, CSS & JavaScript Fundamentals',
    period: '2023 - 2024',
    description:
      'Began the programming journey mastering semantic HTML, modern responsive CSS layouts, and core JavaScript concepts.',
  },
];

const HARD_SKILLS = [
  'HTML5 (95%)',
  'CSS3 & Styling (90%)',
  'JavaScript ES6+ (85%)',
  'React.js (85%)',
  'Git & GitHub (85%)',
  'Firebase (80%)',
  'Supabase (80%)',
  'PostgreSQL (80%)',
  'Flutter (75%)',
  'Django (75%)',
  'Cloud Integration & Deployment (75%)',
];

const SOFT_SKILLS = [
  'Team Leadership & Mentorship',
  'Project Management & Planning',
  'Agile & Scrum Methodologies',
  'Software Architecture & Design',
  'Technical Problem Solving',
  'Code Review & Quality Control',
  'UI/UX Intuition & User Empathy',
  'Adaptive Learning & Continuous Improvement',
];

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderShell({ mainHtml }) {
  return `<div class="prerender-shell">
  <header class="prerender-header">
    <a href="/">Nchonganyi Ernesto (E-DEV)</a>
    <nav aria-label="Primary navigation">
      <a href="/">Home</a>
      <a href="/work">Work</a>
      <a href="/service">Services</a>
      <a href="/contact">Contact</a>
    </nav>
  </header>
  <main class="prerender-main">
    ${mainHtml}
  </main>
  <footer class="prerender-footer">
    <p>Nchonganyi Ernesto — Software Engineer &amp; Frontend Developer · Buea, Cameroon (WAT, UTC+1)</p>
    <p>
      <a href="https://github.com/Nchonganyi-Ernesto/">GitHub</a> ·
      <a href="https://www.linkedin.com/in/nchonganyi-ernesto-5a3549369/">LinkedIn</a> ·
      <a href="mailto:nchonganyiernesto27@gmail.com">nchonganyiernesto27@gmail.com</a>
    </p>
  </footer>
</div>`;
}

function renderProjectSummaryList(projects) {
  return projects
    .map(
      (project) => `<article>
        <h3><a href="/project/${esc(project.id)}">${esc(project.title)}</a></h3>
        <p><strong>${esc(project.projectType)} · ${esc(project.category)} · ${esc(project.year)}</strong></p>
        <p>${esc(project.tagline || project.description)}</p>
        <p>Tech Stack: ${esc(project.tags.join(', '))}</p>
        ${project.link ? `<p><a href="${esc(project.link)}">Live Website</a></p>` : ''}
      </article>`
    )
    .join('\n');
}

function renderHomeBody() {
  const realProjects = projectsMeta.filter((p) => p.projectType === 'Real Project');
  const explorations = projectsMeta.filter((p) => p.projectType === 'Exploration');

  return renderShell({
    mainHtml: `
    <section>
      <h1>Nchonganyi Ernesto — Software Engineer &amp; Frontend Developer</h1>
      <p>Crafting production-ready web applications and innovative solutions like <strong>Pharma-Scout</strong>, with intuitive UI/UX, high-performance frontend architecture, and working knowledge of backend development.</p>
    </section>

    <section id="about">
      <h2>About Me</h2>
      <p><strong>Hi, I'm Nchonganyi Ernesto:</strong> A Software Engineer and Frontend Developer specializing in building clean, modern web applications and innovative solutions like <strong>Pharma-Scout</strong>, with working knowledge of backend development.</p>
      <p>Work Strategy &amp; UI/UX Approach: Refining layout grids, interactions, and responsiveness until every interface is seamlessly professional, fluid, and user-friendly. Available worldwide for remote work with flexible hours.</p>
    </section>

    <section id="by-the-numbers">
      <h2>By The Numbers</h2>
      <ul>
        <li>5+ Clients served</li>
        <li>1K+ Users reached</li>
        <li>3+ yrs Engineering experience (since 2023)</li>
        <li>100% Hands-on involvement</li>
      </ul>
    </section>

    <section id="skills">
      <h2>Skills &amp; Capabilities</h2>
      <h3>Technical Proficiency</h3>
      <p>${esc(HARD_SKILLS.join(' · '))}</p>
      <h3>Soft Skills</h3>
      <p>${esc(SOFT_SKILLS.join(' · '))}</p>
    </section>

    <section id="work">
      <h2>Selected Work (2 Folders, ${projectsMeta.length} Projects)</h2>
      <h3>Real Projects (${realProjects.length})</h3>
      ${renderProjectSummaryList(realProjects)}
      <h3>Explorations (${explorations.length})</h3>
      ${renderProjectSummaryList(explorations)}
    </section>

    <section id="services">
      <h2>Services</h2>
      ${SERVICES.map((s) => `<article><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p></article>`).join('\n')}
    </section>

    <section id="experience">
      <h2>Experience (3+ Years)</h2>
      ${EXPERIENCE.map(
        (e) =>
          `<article><h3>${esc(e.title)} (${esc(e.period)})</h3><p>${esc(e.role)}</p><p>${esc(e.description)}</p></article>`
      ).join('\n')}
    </section>

    <section id="contact">
      <h2>Have a Project in Mind?</h2>
      <p>Available for new projects. Together, we can create something clear and impactful. Contact Nchonganyi Ernesto via <a href="mailto:nchonganyiernesto27@gmail.com">nchonganyiernesto27@gmail.com</a>.</p>
    </section>`,
  });
}

function renderWorkBody() {
  return renderShell({
    mainHtml: `
    <section>
      <h1>Selected Work — Nchonganyi Ernesto</h1>
      <p>A curated index of production applications, mission-critical healthcare networks, and experimental software systems engineered for real-world impact.</p>
      ${renderProjectSummaryList(projectsMeta)}
    </section>`,
  });
}

function renderServicesBody() {
  return renderShell({
    mainHtml: `
    <section>
      <h1>Services &amp; Capabilities — Nchonganyi Ernesto</h1>
      <p>High-impact web engineering and user-centric digital design—delivering production-ready frontend architectures, fluid motion experiences, scalable cloud integrations, and memorable visual brands.</p>
      ${SERVICES.map((s) => `<article><h2>${esc(s.title)}</h2><p>${esc(s.description)}</p></article>`).join('\n')}
    </section>`,
  });
}

function renderContactBody() {
  return renderShell({
    mainHtml: `
    <section>
      <h1>Contact Nchonganyi Ernesto</h1>
      <p>Available for new projects. Whether you have an ambitious build in mind, need technical consultation, or want to explore collaboration opportunities—let's connect.</p>
      <ul>
        <li>Email: <a href="mailto:nchonganyiernesto27@gmail.com">nchonganyiernesto27@gmail.com</a></li>
        <li>GitHub: <a href="https://github.com/Nchonganyi-Ernesto/">Nchonganyi-Ernesto</a></li>
        <li>LinkedIn: <a href="https://www.linkedin.com/in/nchonganyi-ernesto-5a3549369/">nchonganyi-ernesto</a></li>
        <li>Location: Buea, Cameroon (Remote Worldwide)</li>
      </ul>
    </section>`,
  });
}

function renderProjectDetailBody(project) {
  const otherProjects = projectsMeta.filter((p) => p.id !== project.id);

  return renderShell({
    mainHtml: `
    <article>
      <p><a href="/work">Selected Work</a> / ${esc(project.name)}</p>
      <h1>${esc(project.title)}</h1>
      <p>${esc(project.shortSummary)}</p>
      <p><strong>Year:</strong> ${esc(project.year)} · <strong>Category:</strong> ${esc(project.category)} · <strong>Role:</strong> ${esc(project.role)}</p>
      ${project.link ? `<p><a href="${esc(project.link)}">Visit Live Application (${esc(project.link)})</a></p>` : ''}

      <section>
        <h2>The Brief</h2>
        <p>${esc(project.leadStatement || project.overview)}</p>
        <h3>Challenge</h3>
        <p>${esc(project.briefChallenge || project.challenge)}</p>
        <h3>Approach</h3>
        <p>${esc(project.briefApproach || project.solution)}</p>
        ${project.briefOutcome ? `<h3>Outcome</h3><p>${esc(project.briefOutcome)}</p>` : ''}
      </section>

      <section>
        <h2>My Role</h2>
        <p>${esc(project.roleLeadStatement)}</p>
        <ul>
          ${(project.roleHighlights || [])
            .map((item) => `<li><strong>${esc(item.label)}:</strong> ${esc(item.text)}</li>`)
            .join('\n')}
        </ul>
      </section>

      <section>
        <h2>Full Application Functionality</h2>
        <ul>
          ${(project.keyFeatures || [])
            .map((feat) => `<li><strong>${esc(feat.title)}:</strong> ${esc(feat.description)}</li>`)
            .join('\n')}
        </ul>
      </section>

      <section>
        <h2>System Architecture &amp; Design</h2>
        <ul>
          <li><strong>Frontend:</strong> ${esc(project.architecture?.frontend)}</li>
          <li><strong>Backend / Design:</strong> ${esc(project.architecture?.backend || project.architecture?.design || project.architecture?.state)}</li>
          <li><strong>Database &amp; Storage:</strong> ${esc(project.architecture?.database || 'Static / Client Storage')}</li>
          <li><strong>Deployment:</strong> ${esc(project.architecture?.deployment)}</li>
        </ul>
      </section>

      ${
        project.challengesSolved?.length
          ? `<section>
        <h2>Engineering Challenges &amp; Solutions</h2>
        ${project.challengesSolved
          .map((ch) => `<article><h3>${esc(ch.title)}</h3><p>${esc(ch.solution)}</p></article>`)
          .join('\n')}
      </section>`
          : ''
      }

      <section>
        <h2>More Selected Projects</h2>
        <ul>
          ${otherProjects
            .map((p) => `<li><a href="/project/${esc(p.id)}">${esc(p.name)} — ${esc(p.shortSummary)}</a></li>`)
            .join('\n')}
        </ul>
      </section>
    </article>`,
  });
}

function injectHeadAndBody(templateHtml, seo, bodyHtml) {
  const canonicalUrl = getCanonicalUrl(seo.path);
  const safeTitle = esc(seo.title);
  const safeDesc = esc(seo.description);
  const safeUrl = esc(canonicalUrl);

  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${safeUrl}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${safeUrl}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta name="twitter:url" content="[^"]*"\s*\/>/,
    `<meta name="twitter:url" content="${safeUrl}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );

  html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  return html;
}

async function writeRouteHtml(routePath, html) {
  const normalized = routePath.replace(/^\/+|\/+$/g, '');
  const targetDir = normalized ? path.join(DIST_DIR, normalized) : DIST_DIR;
  await fs.mkdir(targetDir, { recursive: true });
  const targetFile = path.join(targetDir, 'index.html');
  await fs.writeFile(targetFile, html, 'utf8');
  return path.relative(DIST_DIR, targetFile).replace(/\\/g, '/');
}

async function main() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  const templateHtml = await fs.readFile(templatePath, 'utf8');

  if (!templateHtml.includes('<div id="root"></div>')) {
    throw new Error('Could not find <div id="root"></div> placeholder in dist/index.html');
  }

  const routes = [
    { seo: ROUTE_SEO.home, bodyHtml: renderHomeBody() },
    { seo: ROUTE_SEO.work, bodyHtml: renderWorkBody() },
    { seo: ROUTE_SEO.service, bodyHtml: renderServicesBody() },
    { seo: ROUTE_SEO.contact, bodyHtml: renderContactBody() },
    ...projectsMeta.map((project) => ({
      seo: getProjectSeo(project),
      bodyHtml: renderProjectDetailBody(project),
    })),
  ];

  const written = [];
  for (const route of routes) {
    const html = injectHeadAndBody(templateHtml, route.seo, route.bodyHtml);
    const relPath = await writeRouteHtml(route.seo.path, html);
    written.push({
      Route: route.seo.path,
      File: `dist/${relPath}`,
      Canonical: getCanonicalUrl(route.seo.path),
    });
  }

  console.log(`\nPrerendered ${written.length} static SEO routes:`);
  console.table(written);
}

main().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
