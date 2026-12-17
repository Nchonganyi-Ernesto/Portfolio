import { useState, useEffect, useRef, useMemo } from 'react';
import './Work.css';
import { projectsData } from '../data/projectsData';
import { getProjectFolders } from '../data/projectFolders';
import ProjectFolderCard from './ProjectFolderCard';

const FILTER_OPTIONS = ['All', 'Real Project', 'Exploration'];

export default function Work({ onSelectProject, isStandalonePage = false }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [isHeaderVisible, setIsHeaderVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Home page folder showcase state
  const [openFolderId, setOpenFolderId] = useState(null);
  const [visibleFolders, setVisibleFolders] = useState({});

  // Standalone /work page card reveal state
  const [isPair1Visible, setIsPair1Visible] = useState(false);
  const [isPair2Visible, setIsPair2Visible] = useState(false);
  const [mobileVisibleCards, setMobileVisibleCards] = useState({});

  const headerRef = useRef(null);
  const folderRefs = useRef({});
  const cardRefs = useRef({});
  const touchScrollAnchorYRef = useRef(null);
  const justOpenedByTouchRef = useRef(null);

  // Derived data for Home folders vs Standalone cards
  const projectFolders = useMemo(
    () => getProjectFolders(projectsData, activeFilter),
    [activeFilter]
  );

  const filteredProjects = useMemo(
    () =>
      activeFilter === 'All'
        ? projectsData
        : projectsData.filter(
            (project) => (project.projectType || project.category) === activeFilter
          ),
    [activeFilter]
  );

  const totalVisibleProjects = useMemo(
    () => projectFolders.reduce((sum, folder) => sum + folder.projects.length, 0),
    [projectFolders]
  );

  // Detect mobile viewport (<= 868px)
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 868);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 1. Header Observer (shared by Home and Standalone page)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsHeaderVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '-10% 0px -20% 0px' }
    );

    if (headerRef.current) {
      observer.observe(headerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // 2. Home Page Folder Reveal Observer
  useEffect(() => {
    if (isStandalonePage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const folderId = entry.target.dataset.folderId;
            if (folderId) {
              setVisibleFolders((prev) => ({ ...prev, [folderId]: true }));
              observer.unobserve(entry.target);
            }
          }
        });
      },
      { threshold: 0.12, rootMargin: '-8% 0px -16% 0px' }
    );

    projectFolders.forEach((folder) => {
      const el = folderRefs.current[folder.id];
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isStandalonePage, projectFolders]);

  // Mobile Central Viewport "Scroll-Hover":
  // Automatically opens whichever folder glides into the central reading band as the user scrolls on mobile
  useEffect(() => {
    if (isStandalonePage || !isMobile) return;

    let rafId = null;

    const syncCenteredFolder = () => {
      rafId = null;

      // Keep a directly touched folder open until the user actually scrolls (> 12px)
      if (touchScrollAnchorYRef.current !== null) {
        if (Math.abs(window.scrollY - touchScrollAnchorYRef.current) < 12) {
          return;
        }
        touchScrollAnchorYRef.current = null;
      }

      const vh = window.innerHeight;
      const bandTop = vh * 0.16;
      const bandBottom = vh * 0.84;
      const viewportCenter = vh / 2;

      let bestId = null;
      let minDistance = Infinity;

      projectFolders.forEach((folder) => {
        const el = folderRefs.current[folder.id];
        if (!el) return;
        const rect = el.getBoundingClientRect();

        if (rect.bottom > bandTop && rect.top < bandBottom) {
          const itemCenter = rect.top + rect.height / 2;
          const distance = Math.abs(viewportCenter - itemCenter);
          if (distance < minDistance) {
            minDistance = distance;
            bestId = folder.id;
          }
        }
      });

      setOpenFolderId((prev) => (prev === bestId ? prev : bestId));
    };

    const scheduleSync = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(syncCenteredFolder);
      }
    };

    syncCenteredFolder();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isStandalonePage, isMobile, projectFolders]);

  // 3. Standalone Page Desktop Pair 1 Observer (First two cards: BloodLink & Pharma-Scout)
  useEffect(() => {
    if (!isStandalonePage || isMobile) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsPair1Visible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '-10% 0px -20% 0px' }
    );

    if (cardRefs.current['bloodlink']) observer.observe(cardRefs.current['bloodlink']);
    if (cardRefs.current['pharmascout']) observer.observe(cardRefs.current['pharmascout']);

    return () => observer.disconnect();
  }, [isStandalonePage, isMobile, activeFilter]);

  // 4. Standalone Page Desktop Pair 2 Observer (Second two cards: KSearch & FoodBistro)
  useEffect(() => {
    if (!isStandalonePage || isMobile) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsPair2Visible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '-10% 0px -20% 0px' }
    );

    if (cardRefs.current['ksearch']) observer.observe(cardRefs.current['ksearch']);
    if (cardRefs.current['foodbistro']) observer.observe(cardRefs.current['foodbistro']);

    return () => observer.disconnect();
  }, [isStandalonePage, isMobile, activeFilter]);

  // 5. Standalone Page Mobile Per-Card Observer
  useEffect(() => {
    if (!isStandalonePage || !isMobile) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cardId = entry.target.dataset.projectId;
            if (cardId) {
              setMobileVisibleCards((prev) => ({ ...prev, [cardId]: true }));
              observer.unobserve(entry.target);
            }
          }
        });
      },
      { threshold: 0.15, rootMargin: '-10% 0px -20% 0px' }
    );

    Object.values(cardRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isStandalonePage, isMobile, activeFilter]);

  // Navigation & folder handlers
  const handleCardClick = (project) => {
    if (onSelectProject) {
      onSelectProject(project);
    } else if (project.link) {
      window.open(project.link, '_blank');
    }
  };

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setOpenFolderId(null);
  };

  const handleOpenFolder = (folderId) => {
    setOpenFolderId(folderId);
  };

  const handleCloseFolder = (folderId) => {
    setOpenFolderId((prev) => (prev === folderId ? null : prev));
  };

  // Mobile Touch Contact "Hover": opens immediately on finger contact without requiring a click
  const handleTouchStartFolder = (folderId) => {
    touchScrollAnchorYRef.current = window.scrollY;
    if (openFolderId !== folderId) {
      justOpenedByTouchRef.current = folderId;
      setOpenFolderId(folderId);
    } else {
      justOpenedByTouchRef.current = null;
    }
  };

  // Mobile Touch Glide "Hover": as a finger moves across folders, whichever is touched opens
  const handleTouchMoveFolders = (e) => {
    if (!e.touches || e.touches.length === 0) return;
    const touch = e.touches[0];
    const targetEl = document.elementFromPoint(touch.clientX, touch.clientY);
    if (!targetEl) return;
    const folderEl = targetEl.closest('.folder-card');
    const folderId = folderEl?.dataset?.folderId;
    if (folderId && folderId !== openFolderId) {
      touchScrollAnchorYRef.current = window.scrollY;
      justOpenedByTouchRef.current = folderId;
      setOpenFolderId(folderId);
    }
  };

  const handleSelectProjectFromFolder = (project, folderId) => {
    if (justOpenedByTouchRef.current === folderId) {
      justOpenedByTouchRef.current = null;
      return;
    }
    handleCardClick(project);
  };

  const folderSummaryLabel = `${projectFolders.length} ${
    projectFolders.length === 1 ? 'FOLDER' : 'FOLDERS'
  }, ${totalVisibleProjects} ${totalVisibleProjects === 1 ? 'PROJECT' : 'PROJECTS'}`;

  return (
    <section
      className={`work-section ${
        isStandalonePage ? 'work-page-standalone' : 'work-section-home'
      } ${isHeaderVisible ? 'in-view' : ''}`}
      id="work"
    >
      <div className="work-container">
        {isStandalonePage ? (
          <>
            {/* Dedicated Work Page Hero Header with Centered Fading Grid Lines */}
            <header className="work-hero-header" ref={headerRef}>
              <div className="work-grid-lines" aria-hidden="true" />

              <div className="work-hero-left">
                <div className="work-code-tag">
                  <span className="code-bracket">&lt;/</span>
                  <span className="status-text">Curated Portfolio</span>
                  <span className="code-bracket">&gt;</span>
                </div>

                <h1 className="work-hero-title">Selected Work</h1>

                <p className="work-hero-subtext">
                  A curated index of production applications, mission-critical healthcare networks,
                  and experimental software systems engineered for real-world impact.
                </p>
              </div>
            </header>

            <div className="work-hero-divider" aria-hidden="true" />
          </>
        ) : (
          /* Standard Home Page Section Header */
          <div className="work-header" ref={headerRef}>
            <h2 className="work-title">/SELECTED WORK</h2>
          </div>
        )}

        {/* Filter Navigation Bar (Maintained for both Home & Standalone views) */}
        <div className="work-controls">
          <div className="filter-tabs">
            {FILTER_OPTIONS.map((filter) => (
              <button
                key={filter}
                className={`filter-tab ${activeFilter === filter ? 'active' : ''}`}
                onClick={() => handleFilterChange(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <a
            href="https://github.com/Nchonganyi-Ernesto/"
            target="_blank"
            rel="noopener noreferrer"
            className="view-all-btn"
          >
            <span>View All Work</span>
            <svg
              className="arrow-icon"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="7" y1="17" x2="17" y2="7"></line>
              <polyline points="7 7 17 7 17 17"></polyline>
            </svg>
          </a>
        </div>

        {/* Home Page: Interactive 3D Folder Showcase */}
        {!isStandalonePage ? (
          <div className="work-folders-wrapper">
            <p className="work-folders-eyebrow">{folderSummaryLabel}</p>

            <div
              className={`project-folders-grid ${
                projectFolders.length === 1 ? 'single-folder' : ''
              }`}
              onTouchMove={handleTouchMoveFolders}
            >
              {projectFolders.map((folder, index) => (
                <ProjectFolderCard
                  key={folder.id}
                  folder={folder}
                  isOpen={openFolderId === folder.id}
                  isVisible={Boolean(visibleFolders[folder.id])}
                  staggerDelay={isMobile ? 0 : index * 0.16}
                  cardRef={(el) => {
                    folderRefs.current[folder.id] = el;
                  }}
                  onOpen={handleOpenFolder}
                  onClose={handleCloseFolder}
                  onTouchStartFolder={handleTouchStartFolder}
                  onSelectProject={handleSelectProjectFromFolder}
                />
              ))}
            </div>
          </div>
        ) : (
          /* Standalone /work Page: Full 2x2 Detailed Project Cards Grid */
          <div className="projects-grid">
            {filteredProjects.map((project, index) => {
              const originalIndex = projectsData.findIndex((p) => p.id === project.id);
              const isFirstPair = originalIndex < 2;

              const isAnimated = isMobile
                ? !!mobileVisibleCards[project.id]
                : isFirstPair
                ? isPair1Visible
                : isPair2Visible;

              const staggerDelay = isMobile ? 0 : (index % 2) * 0.22;

              return (
                <article
                  key={project.id}
                  ref={(el) => {
                    cardRefs.current[project.id] = el;
                  }}
                  data-project-id={project.id}
                  className={`project-card ${isAnimated ? 'is-animated' : ''}`}
                  style={{
                    transitionDelay: `${staggerDelay}s`,
                  }}
                >
                  <div
                    className="project-image-wrapper"
                    onClick={() => handleCardClick(project)}
                    role="button"
                    tabIndex={0}
                    aria-label={`View full case study of ${project.title}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleCardClick(project);
                      }
                    }}
                  >
                    <img
                      src={project.image}
                      alt={project.title}
                      className="project-img"
                      loading="lazy"
                      decoding="async"
                    />

                    <div
                      className="project-view-badge"
                      aria-label={`View details of ${project.title}`}
                    >
                      <svg
                        className="view-icon-svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2 12s3-7 10-7 7 7 7 7-3 7-10 7-10-7-10-7Z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                      <span className="view-badge-label">View Project</span>
                    </div>
                  </div>

                  <div className="project-info">
                    <h3 className="project-title">
                      <button
                        type="button"
                        className="project-title-btn"
                        onClick={() => handleCardClick(project)}
                      >
                        {project.title}
                      </button>
                    </h3>

                    <p className="project-desc">{project.description}</p>

                    <div className="project-card-footer">
                      <div className="project-tags">
                        {project.tags.map((tag, tIdx) => (
                          <span key={tIdx} className="tech-pill">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
