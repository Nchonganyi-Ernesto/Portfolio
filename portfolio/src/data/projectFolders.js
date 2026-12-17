/**
 * Folder definitions and grouping logic for the Home page Selected Work showcase.
 * Adding a new category or project automatically populates its matching folder.
 */

export const FOLDER_DEFINITIONS = [
  {
    id: 'real-projects',
    filterType: 'Real Project',
    title: 'Real Projects',
    pathLabel: '~/PROJECTS/REAL-PROJECTS',
    indexLabel: '01',
    description:
      'Production web applications and mission-critical healthcare platforms built for real-world impact.',
    accent: 'rose',
    iconType: 'window',
  },
  {
    id: 'explorations',
    filterType: 'Exploration',
    title: 'Explorations',
    pathLabel: '~/PROJECTS/EXPLORATIONS',
    indexLabel: '02',
    description:
      'Interactive AdTech prototypes, restaurant ordering flows, and creative frontend system experiments.',
    accent: 'sky',
    iconType: 'terminal',
  },
];

/**
 * Groups the flat projectsData list into structured folder objects,
 * optionally narrowed by the active filter tab ('All' | 'Real Project' | 'Exploration').
 */
export function getProjectFolders(projects, activeFilter = 'All') {
  const definitions =
    activeFilter === 'All'
      ? FOLDER_DEFINITIONS
      : FOLDER_DEFINITIONS.filter((folder) => folder.filterType === activeFilter);

  return definitions
    .map((folder) => ({
      ...folder,
      projects: projects.filter(
        (project) => (project.projectType || project.category) === folder.filterType
      ),
    }))
    .filter((folder) => folder.projects.length > 0);
}
