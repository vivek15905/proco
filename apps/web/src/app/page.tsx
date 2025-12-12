'use client';

import { Button } from '@monorepo/ui';
import React from 'react';

export default function Home() {
  const handleClick = () => {
    alert('Button clicked from shared UI package!');
  };

  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>Welcome to Monorepo Web App</h1>
      <p>This is a Next.js 14 application using the App Router.</p>
      <div style={{ marginTop: '1rem' }}>
        <Button onClick={handleClick}>Click me!</Button>
      </div>
    </main>
  );
}
