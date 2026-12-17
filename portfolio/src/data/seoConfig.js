/**
 * Single source of truth for per-route SEO metadata (title, description,
 * canonical URL, Open Graph, and Twitter tags). Shared by App.jsx at runtime
 * and scripts/prerender-routes.mjs at build time.
 */

export const SITE_URL = 'https://e-dev1.netlify.app';
export const SITE_NAME = 'Nchonganyi Ernesto';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/heroimage.png`;

export const ROUTE_SEO = {
  home: {
    path: '/',
    title: 'Nchonganyi Ernesto | Software Engineer & Frontend Developer',
    description:
      'Nchonganyi Ernesto - Software Engineer and Frontend Developer enthusiastic about tech and building innovative solutions like Pharma-Scout and BloodLink.',
  },
  work: {
    path: '/work',
    title: 'Selected Work | Nchonganyi Ernesto',
    description:
      'Explore production web applications and UI explorations built by Nchonganyi Ernesto, including Pharma-Scout, BloodLink, KSearch, FoodBistro, and SuaveBrand.',
  },
  service: {
    path: '/service',
    title: 'Services & Solutions | Nchonganyi Ernesto',
    description:
      'Web design & frontend development, interactive motions & animations, cloud deployment (Supabase, Firebase, PostgreSQL), and digital branding by Nchonganyi Ernesto.',
  },
  contact: {
    path: '/contact',
    title: 'Contact | Nchonganyi Ernesto',
    description:
      'Get in touch with Nchonganyi Ernesto for web engineering, React frontend architecture, UI/UX design systems, or technical collaboration.',
  },
};

export function getProjectSeo(project) {
  return {
    path: `/project/${project.id}`,
    title: `${project.title} | ${SITE_NAME}`,
    description: project.tagline || project.shortSummary || project.description,
  };
}

export function getCanonicalUrl(routePath) {
  if (!routePath || routePath === '/') return `${SITE_URL}/`;
  return `${SITE_URL}${routePath.startsWith('/') ? routePath : `/${routePath}`}`;
}

function setMetaTag(selector, attrName, attrValue, content) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonicalLink(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Updates document <title>, <meta name="description">, <link rel="canonical">,
 * Open Graph, and Twitter Card tags dynamically during client-side navigation.
 */
export function applyRouteSeo({ path, title, description }) {
  if (typeof document === 'undefined') return;
  const canonicalUrl = getCanonicalUrl(path);

  document.title = title;
  setCanonicalLink(canonicalUrl);

  setMetaTag('meta[name="description"]', 'name', 'description', description);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  setMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', canonicalUrl);
}
