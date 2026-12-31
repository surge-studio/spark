// Accept requests from the host assigned to this preview only.
const previewHost = process.env.CODEX_PREVIEW_HOST;

if (previewHost && !/^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/iu.test(previewHost)) {
  throw new Error(
    'CODEX_PREVIEW_HOST must be a single hostname without a scheme or port.'
  );
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(previewHost && { allowedDevOrigins: [previewHost] }),
  reactStrictMode: true,
  devIndicators: false,
  transpilePackages: ['@spark/content', '@spark/registry'],
  async redirects() {
    return [
      {
        source: '/docs/components',
        destination: '/components',
        permanent: true,
      },
      {
        source: '/docs/components/:slug',
        destination: '/components/:slug',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
