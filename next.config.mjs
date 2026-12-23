/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // Keep the old worker reachable so installed clients can retire cached pages.
    return ["www.hamboimindcare.site", "hamboimindcare.site"].flatMap((host) => {
      const has = [{ type: "host", value: host }]
      return [
        { source: "/", has, destination: "https://www.hamboimindcare.com/", permanent: true },
        {
          source: "/:path((?!api/|_next/|service-worker[.]js$).+)",
          has,
          destination: "https://www.hamboimindcare.com/:path",
          permanent: true,
        },
      ]
    })
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig