/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Явно выключено: не публиковать source maps в продакшн-бандле,
  // чтобы минифицированный JS не разворачивался обратно в читаемый исходник.
  productionBrowserSourceMaps: false,
};

export default nextConfig;
