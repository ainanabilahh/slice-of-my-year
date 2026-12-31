import { getStore } from '@netlify/blobs';

// How many people have made a cake. Only the number is kept, nothing about them or their cakes.
export default async (request, context) => {
  const counts = getStore({ name: 'counts', consistency: 'strong' });

  if (request.method === 'GET') {
    const cakes = Number(await counts.get('cakes')) || 0;
    return new Response(`${cakes} ${cakes === 1 ? 'cake' : 'cakes'} made`, {
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
    });
  }

  // Test copies of the site share the same number, so only the live one may add to it
  const live = context.deploy.context === 'production';
  if (!live || request.headers.get('Sec-Fetch-Site') === 'cross-site')
    return new Response(null, { status: 403 });

  // If someone else was counted in the same moment, the save is refused, so read the new number and try again
  for (let attempt = 0; attempt < 8; attempt++) {
    const now = await counts.getWithMetadata('cakes');
    const next = String((Number(now?.data) || 0) + 1);
    const { modified } = await counts.set(
      'cakes',
      next,
      now ? { onlyIfMatch: now.etag } : { onlyIfNew: true },
    );
    if (modified) return new Response(null, { status: 204 });
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 100 * (attempt + 1)));
  }
  return new Response(null, { status: 503 });
};

export const config = {
  path: '/count',
  method: ['GET', 'POST'],
  // Slows down anyone who tries to push the number up
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
