import { NextApiRequest } from 'next';

/**
 * Read the raw request body for Pages API routes with `bodyParser: false`.
 * Empty-body POSTs (and streams already consumed by Next) must not hang —
 * listeners attached after `end` never fire.
 */
export async function getRawBody(req: NextApiRequest): Promise<Buffer> {
  const contentLength = req.headers['content-length'];
  if (contentLength === '0') {
    return Buffer.alloc(0);
  }

  // Stream already finished (bodyParser ran, or empty body ended before we listened)
  const readableEnded = Boolean((req as { readableEnded?: boolean }).readableEnded);
  const complete = Boolean((req as { complete?: boolean }).complete);
  if (readableEnded || complete) {
    return Buffer.alloc(0);
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}