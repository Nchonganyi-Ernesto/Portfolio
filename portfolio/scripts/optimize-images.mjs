/**
 * Portfolio Image Optimization Script
 * ---------------------------------------------------------------------------
 * Converts and resizes raster assets into low-network WebP versions (plus
 * compressed PNG fallbacks for favicon & Open Graph SEO crawlers).
 *
 * Usage:
 *   npm run optimize:images
 *   npm run optimize:images -- src/assets/new-screenshot.png
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

// Preset optimization targets for the core portfolio assets
const PORTFOLIO_TARGETS = [
  // Project screenshots (src/assets -> 1200px max width WebP)
  {
    input: 'src/assets/ads-hero.PNG',
    output: 'src/assets/ksearch.webp',
    maxWidth: 1200,
    format: 'webp',
    options: { quality: 80, effort: 6 },
  },
  {
    input: 'src/assets/restaurant-image.PNG',
    output: 'src/assets/foodbistro.webp',
    maxWidth: 1200,
    format: 'webp',
    options: { quality: 80, effort: 6 },
  },
  {
    input: 'src/assets/BLOODLINK.jpeg',
    output: 'src/assets/bloodlink.webp',
    maxWidth: 1200,
    format: 'webp',
    options: { quality: 80, effort: 6 },
  },
  {
    input: 'src/assets/pharma-scout-image.PNG',
    output: 'src/assets/pharma-scout.webp',
    maxWidth: 1200,
    format: 'webp',
    options: { quality: 80, effort: 6 },
  },

  // Navbar brand logo (rendered at 48px height -> 360px wide 3x crisp WebP)
  {
    input: 'src/assets/LOGO.png',
    output: 'src/assets/logo.webp',
    maxWidth: 360,
    format: 'webp',
    options: { quality: 86, alphaQuality: 95, effort: 6 },
  },

  // Favicon & apple-touch-icon PNG (256px wide palette-compressed PNG for broad support)
  {
    input: 'public/LOGO.png',
    output: 'public/LOGO.png',
    maxWidth: 256,
    format: 'png',
    options: { compressionLevel: 9, palette: true, quality: 88, effort: 10 },
  },

  // Hero & About transparent portrait (900px wide ~2x Retina WebP with crisp alpha)
  {
    input: 'public/heroimage.png',
    output: 'public/heroimage.webp',
    maxWidth: 900,
    format: 'webp',
    options: { quality: 84, alphaQuality: 90, effort: 6 },
  },

  // Contact card small circular avatar (50x50px display -> 160px wide WebP)
  {
    input: 'public/heroimage.png',
    output: 'public/heroimage-avatar.webp',
    maxWidth: 160,
    format: 'webp',
    options: { quality: 84, alphaQuality: 90, effort: 6 },
  },

  // Social / Open Graph PNG fallback (compressed so OG & Twitter crawlers load fast too)
  {
    input: 'public/heroimage.png',
    output: 'public/heroimage.png',
    maxWidth: 900,
    format: 'png',
    options: { compressionLevel: 9, palette: true, quality: 85, effort: 10 },
  },

  // Atmospheric cloud background (opaque soft texture -> 1440px wide WebP)
  {
    input: 'public/BG IMAGE.png',
    output: 'public/bg-image.webp',
    maxWidth: 1440,
    format: 'webp',
    options: { quality: 74, effort: 6 },
  },

  // Experience internship photos (tilted card + lightbox -> 900px max dimension WebP)
  {
    input: 'public/internimage.jpeg',
    output: 'public/internimage.webp',
    maxWidth: 900,
    maxHeight: 900,
    format: 'webp',
    options: { quality: 78, effort: 6 },
  },
  {
    input: 'public/kwataintern image.jpeg',
    output: 'public/kwataintern-image.webp',
    maxWidth: 900,
    maxHeight: 900,
    format: 'webp',
    options: { quality: 78, effort: 6 },
  },
];

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function optimizeTarget({ input, output, maxWidth, maxHeight, format, options }) {
  const inputPath = path.resolve(ROOT_DIR, input);
  const outputPath = path.resolve(ROOT_DIR, output);

  if (!(await fileExists(inputPath))) {
    return null;
  }

  const inputBuffer = await fs.readFile(inputPath);
  const beforeBytes = inputBuffer.length;

  let pipeline = sharp(inputBuffer).rotate(); // auto-orient from EXIF before stripping metadata

  if (maxWidth || maxHeight) {
    pipeline = pipeline.resize({
      width: maxWidth,
      height: maxHeight,
      fit: 'inside',
      withoutEnlargement: true,
    });
  }

  if (format === 'webp') {
    pipeline = pipeline.webp(options);
  } else if (format === 'png') {
    pipeline = pipeline.png(options);
  }

  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
  await fs.writeFile(outputPath, data);

  const afterBytes = data.length;
  const savedPct = (((beforeBytes - afterBytes) / beforeBytes) * 100).toFixed(1);

  return {
    input,
    output,
    dimensions: `${info.width}x${info.height}`,
    before: formatKB(beforeBytes),
    after: formatKB(afterBytes),
    saved: `${savedPct}%`,
    beforeBytes,
    afterBytes,
  };
}

async function optimizeCustomArgs(args) {
  const results = [];
  for (const arg of args) {
    const parsed = path.parse(arg);
    const slug = parsed.name.toLowerCase().replace(/\s+/g, '-');
    const output = path.join(parsed.dir, `${slug}.webp`).replace(/\\/g, '/');
    const res = await optimizeTarget({
      input: arg,
      output,
      maxWidth: 1200,
      format: 'webp',
      options: { quality: 80, effort: 6 },
    });
    if (res) results.push(res);
  }
  return results;
}

async function main() {
  const cliArgs = process.argv.slice(2);
  const results = [];

  if (cliArgs.length > 0) {
    results.push(...(await optimizeCustomArgs(cliArgs)));
  } else {
    for (const target of PORTFOLIO_TARGETS) {
      const res = await optimizeTarget(target);
      if (res) results.push(res);
    }
  }

  if (results.length === 0) {
    console.log('No matching source images found to optimize.');
    return;
  }

  console.table(
    results.map(({ input, output, dimensions, before, after, saved }) => ({
      Source: input,
      Output: output,
      Size: dimensions,
      Before: before,
      After: after,
      Saved: saved,
    }))
  );
}

main().catch((err) => {
  console.error('Image optimization failed:', err);
  process.exit(1);
});
