// This file is no longer required in Next.js 15 and can be safely deleted.
// Project-level configuration is now handled automatically.
module.exports = {
    images: {
      remotePatterns: [ 
        {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'api.qrserver.com',
        port: '',
        pathname: '/**',
      }
    ],
    },
    allowedDevOrigins: [
        "https://9000-firebase-studio-1752801591404.cluster-wfwbjypkvnfkaqiqzlu3ikwjhe.cloudworkstations.dev",
    ]
  }
    