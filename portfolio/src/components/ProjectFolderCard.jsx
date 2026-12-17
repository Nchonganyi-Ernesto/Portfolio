import { useId, useRef } from 'react';
import './ProjectFolderCard.css';

/**
 * Computes balanced CSS custom properties for fanning project cards out of the folder.
 * Automatically adapts whether a folder holds 1, 2, 3, or more projects.
 */
function getCardFanVars(index, total) {
  if (total === 1) {
    return {
      '--fan-x': '0px',
      '--fan-y': '-108px',
      '--fan-rot': '0deg',
      '--peek-x': '0px',
      '--peek-y': '-10px',
      '--peek-rot': '0deg',
      '--card-delay': '0.02s',
    };
  }

  if (total === 2) {
    const isLeft = index === 0;
    return {
      '--fan-x': isLeft ? '-74px' : '74px',
      '--fan-y': isLeft ? '-110px' : '-104px',
      '--fan-rot': isLeft ? '-7.5deg' : '7.5deg',
      '--peek-x': isLeft ? '-11px' : '11px',
      '--peek-y': isLeft ? '-10px' : '-7px',
      '--peek-rot': isLeft ? '-4deg' : '4deg',
      '--card-delay': isLeft ? '0.02s' : '0.08s',
    };
  }

  // General balanced fan for 3+ projects
  const normalized = (index / (total - 1)) * 2 - 1; // -1 to +1
  const fanX = Math.round(normalized * 92);
  const fanY = Math.round(-116 + Math.abs(normalized) * 14);
  const fanRot = (normalized * 11).toFixed(1);

  return {
    '--fan-x': `${fanX}px`,
    '--fan-y': `${fanY}px`,
    '--fan-rot': `${fanRot}deg`,
    '--peek-x': `${Math.round(normalized * 14)}px`,
    '--peek-y': `${Math.round(-10 + Math.abs(normalized) * 4)}px`,
    '--peek-rot': `${(normalized * 5).toFixed(1)}deg`,
    '--card-delay': `${(index * 0.05).toFixed(2)}s`,
  };
}

/**
 * Minimal icon rendered on the bottom-left corner of the glossy folder front flap.
 */
function FolderFlapIcon({ type }) {
  if (type === 'terminal') {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <polyline points="8 10 11 12.5 8 15" />
        <line x1="13" y1="15" x2="16" y2="15" />
      </svg>
    );
  }

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <line x1="3" y1="9" x2="21" y2="9" />
    </svg>
  );
}

/**
 * Smooth macOS-inspired folder back plate with curved top-left tab shoulder.
 */
function FolderBackPlate({ gradientId }) {
  return (
    <svg
      className="folder-back-svg"
      viewBox="0 0 214 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="107" y1="0" x2="107" y2="156" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--folder-back-top)" />
          <stop offset="100%" stopColor="var(--folder-back-bottom)" />
        </linearGradient>
      </defs>
      <path
        d="M 0 14 Q 0 0 14 0 L 66 0 C 78 0 82 20 96 20 L 200 20 Q 214 20 214 34 L 214 140 Q 214 156 198 156 L 16 156 Q 0 156 0 140 Z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
}

/**
 * Individual project preview card tucked inside the folder pocket,
 * springing upward and outward when the folder opens.
 */
function FolderProjectPreview({ project, fanVars, isFolderOpen, onSelect }) {
  const shortName = project.name || project.title.split(' - ')[0];

  const handleClick = (e) => {
    if (!isFolderOpen) return;
    e.stopPropagation();
    onSelect(project);
  };

  return (
    <button
      type="button"
      className="folder-preview-card"
      style={fanVars}
      onClick={handleClick}
      tabIndex={isFolderOpen ? 0 : -1}
      aria-label={`Open ${shortName} (${project.year}) case study`}
    >
      <img
        src={project.image}
        alt={project.title}
        className="folder-preview-img"
        loading="lazy"
      />
      <div className="folder-preview-scrim" aria-hidden="true" />

      <span className="folder-preview-arrow" aria-hidden="true">
        ↗
      </span>

      <div className="folder-preview-meta">
        <span className="folder-preview-name">{shortName}</span>
        <span className="folder-preview-year">{project.year}</span>
      </div>
    </button>
  );
}

/**
 * Interactive 3D Folder Card for the Home page Selected Work showcase.
 * - Desktop: smoothly opens on hover and lets the user navigate directly to any fanned project card.
 * - Mobile/Touch: tap toggles the folder open so each fanned project card can be tapped cleanly.
 * - Keyboard: supports Enter/Space to toggle and Escape to close.
 */
export default function ProjectFolderCard({
  folder,
  isOpen,
  isVisible,
  staggerDelay = 0,
  cardRef,
  onOpen,
  onClose,
  onToggle,
  onSelectProject,
}) {
  const uid = useId().replace(/:/g, '');
  const backGradId = `folder-back-grad-${folder.id}-${uid}`;
  const lastPointerTypeRef = useRef('mouse');
  const projectCount = folder.projects.length;
  const formattedCount = String(projectCount).padStart(2, '0');
  const projectLabel = projectCount === 1 ? '1 project' : `${projectCount} projects`;

  const handlePointerEnter = (e) => {
    if (e.pointerType === 'mouse') {
      onOpen(folder.id);
    }
  };

  const handlePointerLeave = (e) => {
    if (e.pointerType === 'mouse') {
      onClose(folder.id);
    }
  };

  const handlePointerDown = (e) => {
    lastPointerTypeRef.current = e.pointerType || 'mouse';
  };

  const handleCardClick = () => {
    // On touch/pen devices, tapping toggles the folder open/closed.
    // On desktop mouse, hover already controls open/close so clicking keeps it open.
    if (lastPointerTypeRef.current !== 'mouse') {
      onToggle(folder.id);
    } else if (!isOpen) {
      onOpen(folder.id);
    }
  };

  const handleCardKeyDown = (e) => {
    if (e.target !== e.currentTarget) {
      if (e.key === 'Escape') {
        onClose(folder.id);
        e.currentTarget.focus();
      }
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggle(folder.id);
    } else if (e.key === 'Escape' && isOpen) {
      onClose(folder.id);
    }
  };

  return (
    <article
      ref={cardRef}
      data-folder-id={folder.id}
      className={`folder-card folder-accent-${folder.accent} ${isVisible ? 'is-animated' : ''} ${
        isOpen ? 'is-open' : ''
      }`}
      style={{ transitionDelay: `${staggerDelay}s` }}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      tabIndex={0}
      aria-expanded={isOpen}
      aria-label={`${folder.title} folder containing ${projectLabel}. ${
        isOpen ? 'Select a project card to view details.' : 'Hover or activate to open.'
      }`}
    >
      {/* Top Interactive Visual Stage */}
      <div className="folder-stage">
        {/* Monospace Directory Header (fades cleanly out when cards fan upward) */}
        <div className="folder-stage-topbar" aria-hidden="true">
          <span className="folder-path-text">{folder.pathLabel}</span>
          <span className="folder-index-text">{folder.indexLabel}</span>
        </div>

        {/* Soft Ambient Accent Glow Behind Folder */}
        <div className="folder-ambient-glow" aria-hidden="true" />

        {/* 3D Layered Folder Assembly */}
        <div className="folder-3d-assembly">
          {/* Layer 1: Folder Back Plate with Curved Tab */}
          <div className="folder-back-layer">
            <FolderBackPlate gradientId={backGradId} />
          </div>

          {/* Layer 2: Fanned Project Cards Nestled Inside Pocket */}
          <div className="folder-cards-fan">
            {folder.projects.map((project, idx) => (
              <FolderProjectPreview
                key={project.id}
                project={project}
                fanVars={getCardFanVars(idx, projectCount)}
                isFolderOpen={isOpen}
                onSelect={onSelectProject}
              />
            ))}
          </div>

          {/* Layer 3: Glossy Tilting Folder Front Flap */}
          <div className="folder-front-flap" aria-hidden="true">
            <div className="folder-front-sheen" />
            <div className="folder-front-footer">
              <span className="folder-flap-icon">
                <FolderFlapIcon type={folder.iconType} />
              </span>
              <span className="folder-flap-count">{formattedCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Folder Metadata Footer */}
      <div className="folder-meta-footer">
        <div className="folder-meta-top">
          <h3 className="folder-meta-title">{folder.title}</h3>
          <span className="folder-count-pill">
            <span className="folder-count-dot" aria-hidden="true" />
            <span>{projectLabel}</span>
          </span>
        </div>
        <p className="folder-meta-desc">{folder.description}</p>
      </div>
    </article>
  );
}
