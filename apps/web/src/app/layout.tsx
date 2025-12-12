import React from 'react';

export const metadata = {
  title: 'Monorepo Web App',
  description: 'Next.js 14 application in a Turborepo monorepo',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
