import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const site = process.env.PREVIEW_SITE_DIR
  ? path.resolve(process.env.PREVIEW_SITE_DIR)
  : fileURLToPath(new URL('../_site/', import.meta.url));
const fallbackSite = process.env.PREVIEW_FALLBACK_SITE_DIR
  ? path.resolve(process.env.PREVIEW_FALLBACK_SITE_DIR)
  : null;
const sitePathPrefix = (process.env.PREVIEW_SITE_PATH_PREFIX ?? '').replace(/^\/+|\/+$/g, '');
export const previewPrefix = '/precision-dental/';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };

export async function startPreviewServer() {
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://localhost');
      const isRootPage = url.pathname === '/' || url.pathname === '/index.html';
      const isDentalScopePath = url.pathname === '/dental-scope' || url.pathname.startsWith('/dental-scope/');
      if (!isRootPage && !isDentalScopePath && !url.pathname.startsWith(previewPrefix)) {
        response.writeHead(404).end();
        return;
      }
      let relative = decodeURIComponent(isRootPage
        ? url.pathname.slice(1)
        : isDentalScopePath
          ? url.pathname.slice(1)
          : url.pathname.slice(previewPrefix.length));
      if (url.pathname === '/dental-scope') relative = 'dental-scope/';
      let requestRoot = fallbackSite && (isRootPage || isDentalScopePath) ? fallbackSite : site;
      if (sitePathPrefix && !isRootPage && !isDentalScopePath) {
        if (relative === sitePathPrefix) relative = '';
        else if (relative.startsWith(`${sitePathPrefix}/`)) relative = relative.slice(sitePathPrefix.length + 1);
        else if (fallbackSite) requestRoot = fallbackSite;
        else {
          response.writeHead(404).end();
          return;
        }
      }
      if (!relative || relative.endsWith('/')) relative += 'index.html';
      const resolvedRoot = path.resolve(requestRoot);
      const filename = path.resolve(resolvedRoot, relative);
      if (!filename.startsWith(resolvedRoot + path.sep)) {
        response.writeHead(403).end();
        return;
      }
      const body = await readFile(filename);
      response.writeHead(200, { 'Content-Type': types[path.extname(filename)] ?? 'application/octet-stream' }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return {
    origin: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise(resolve => {
      server.closeAllConnections();
      server.close(resolve);
    }),
  };
}

export const browserOptions = {
  ...(process.platform === 'win32' ? { channel: 'chrome' } : {}),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
};
