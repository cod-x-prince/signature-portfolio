import fs from 'node:fs';
import path from 'node:path';

export interface ResolvedMediaAsset {
  size: number;
  contentType: string;
  createReadStream: (start: number, end: number) => NodeJS.ReadableStream;
}

/**
 * Storage resolver for protected video assets.
 * Currently backed by local `server-media/`; swap this helper to move to
 * private Cloudflare R2 or Vercel Blob without changing route handlers.
 */
export async function resolveMediaStream(
  mediaKey: string
): Promise<ResolvedMediaAsset | null> {
  const serverMediaRoot = path.resolve(process.cwd(), 'server-media');
  const resolvedPath = path.resolve(serverMediaRoot, mediaKey);

  if (
    resolvedPath !== serverMediaRoot &&
    !resolvedPath.startsWith(serverMediaRoot + path.sep)
  ) {
    return null;
  }

  try {
    const stat = await fs.promises.stat(resolvedPath);
    if (!stat.isFile()) {
      return null;
    }

    return {
      size: stat.size,
      contentType: 'video/mp4',
      createReadStream: (start: number, end: number) =>
        fs.createReadStream(resolvedPath, { start, end }),
    };
  } catch {
    return null;
  }
}
