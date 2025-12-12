/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@monorepo/ui', '@monorepo/api-client', '@monorepo/config'],
  reactStrictMode: true,
};

module.exports = nextConfig;
