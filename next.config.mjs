/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  // Posters komen van de beeldserver van TMDB.
  // TMDB levert ze al in de goede maat (w342, w185, ...). Daarom laten we Vercel
  // ze niet nog eens omzetten: dat scheelt tijd en het gratis Vercel-plan heeft
  // daar maar 5.000 per maand voor.
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/**",
      },
    ],
  },
};

export default nextConfig;
