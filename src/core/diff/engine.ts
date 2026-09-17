import pixelmatch from 'pixelmatch';
import { BoundingBox, VisualDiffResult } from '../types';

export function loadImageFromDataUrl(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(new Error('Failed to load image: ' + e));
    img.src = dataUrl;
  });
}

/**
 * Cluster diff pixels into odiff-style bounding box regions
 */
export function clusterDiffPixelsToRegions(
  diffBuffer: Uint8ClampedArray,
  width: number,
  height: number,
  gridSize = 24
): BoundingBox[] {
  const cols = Math.ceil(width / gridSize);
  const rows = Math.ceil(height / gridSize);
  const grid = new Uint8Array(cols * rows);

  // Mark grid cells containing diff pixels (pixelmatch writes red pixels [255, 0, 0, 255] or color)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      // pixelmatch default diff color has alpha > 0 and red/blue channel set
      if (diffBuffer[idx + 3] > 0 && (diffBuffer[idx] > 200 || diffBuffer[idx + 2] > 200)) {
        const c = Math.floor(x / gridSize);
        const r = Math.floor(y / gridSize);
        grid[r * cols + c] = 1;
      }
    }
  }

  // Group contiguous active grid cells using connected components
  const visited = new Uint8Array(cols * rows);
  const regions: BoundingBox[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (grid[idx] === 1 && visited[idx] === 0) {
        let minX = c;
        let maxX = c;
        let minY = r;
        let maxY = r;

        const queue: [number, number][] = [[c, r]];
        visited[idx] = 1;

        while (queue.length > 0) {
          const [currC, currR] = queue.shift()!;
          minX = Math.min(minX, currC);
          maxX = Math.max(maxX, currC);
          minY = Math.min(minY, currR);
          maxY = Math.max(maxY, currR);

          // Check 8 neighbors
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const nc = currC + dx;
              const nr = currR + dy;
              if (nc >= 0 && nc < cols && nr >= 0 && nr < rows) {
                const nIdx = nr * cols + nc;
                if (grid[nIdx] === 1 && visited[nIdx] === 0) {
                  visited[nIdx] = 1;
                  queue.push([nc, nr]);
                }
              }
            }
          }
        }

        // Convert grid coords back to pixel bounding box
        regions.push({
          x: minX * gridSize,
          y: minY * gridSize,
          width: Math.min((maxX - minX + 1) * gridSize, width - minX * gridSize),
          height: Math.min((maxY - minY + 1) * gridSize, height - minY * gridSize),
        });
      }
    }
  }

  return regions;
}

export async function computeVisualDiff(
  baselineDataUrl: string,
  currentDataUrl: string,
  baselineName: string,
  currentName: string,
  thresholdPercent = 0.2
): Promise<VisualDiffResult> {
  const [imgBaseline, imgCurrent] = await Promise.all([
    loadImageFromDataUrl(baselineDataUrl),
    loadImageFromDataUrl(currentDataUrl),
  ]);

  const width = Math.max(imgBaseline.naturalWidth || imgBaseline.width, imgCurrent.naturalWidth || imgCurrent.width);
  const height = Math.max(imgBaseline.naturalHeight || imgBaseline.height, imgCurrent.naturalHeight || imgCurrent.height);

  const canvasA = document.createElement('canvas');
  canvasA.width = width;
  canvasA.height = height;
  const ctxA = canvasA.getContext('2d')!;
  ctxA.drawImage(imgBaseline, 0, 0, width, height);
  const dataA = ctxA.getImageData(0, 0, width, height);

  const canvasB = document.createElement('canvas');
  canvasB.width = width;
  canvasB.height = height;
  const ctxB = canvasB.getContext('2d')!;
  ctxB.drawImage(imgCurrent, 0, 0, width, height);
  const dataB = ctxB.getImageData(0, 0, width, height);

  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = width;
  diffCanvas.height = height;
  const ctxDiff = diffCanvas.getContext('2d')!;
  const diffImageData = ctxDiff.createImageData(width, height);

  const diffPixels = pixelmatch(
    dataA.data,
    dataB.data,
    diffImageData.data,
    width,
    height,
    { threshold: 0.1, diffColor: [239, 68, 68] } // Crimson red diff
  );

  ctxDiff.putImageData(diffImageData, 0, 0);

  const totalPixels = width * height;
  const diffPercentage = Number(((diffPixels / totalPixels) * 100).toFixed(4));
  const passed = diffPercentage <= thresholdPercent;

  const regionGroups = clusterDiffPixelsToRegions(diffImageData.data, width, height);

  return {
    baselineName,
    currentName,
    diffPercentage,
    diffPixels,
    totalPixels,
    passed,
    threshold: thresholdPercent,
    diffImageDataUrl: diffCanvas.toDataURL('image/png'),
    regionGroups,
  };
}
