let appPromise = null;

export default async function handler(req, res) {
  try {
    if (!appPromise) {
      appPromise = import('./_server.mjs');
    }
    const mod = await appPromise;
    return mod.default(req, res);
  } catch (err) {
    appPromise = null;
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: 'Serverless startup error',
        message: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      }),
    );
  }
}
