import bloodlinkImg from '../assets/bloodlink.webp';
import pharmaScoutImg from '../assets/pharma-scout.webp';
import ksearchImg from '../assets/ksearch.webp';
import foodbistroImg from '../assets/foodbistro.webp';
import sauvebrandImg from '../assets/sauvebrand.webp';
import { projectsMeta } from './projectsMeta';

const PROJECT_IMAGES = {
  bloodlink: bloodlinkImg,
  pharmascout: pharmaScoutImg,
  ksearch: ksearchImg,
  foodbistro: foodbistroImg,
  suavebrand: sauvebrandImg,
};

export const projectsData = projectsMeta.map((project) => ({
  ...project,
  image: PROJECT_IMAGES[project.id],
}));
