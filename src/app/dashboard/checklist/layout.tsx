'use client';

import React from 'react';
import ModernLayout from '@/components/modernLayount';

interface LayoutProps {
  children: React.ReactNode;
}

export default function ChecklistsLayout({ children }: LayoutProps) {
  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div style={{ flex: 1 }}>
        <ModernLayout>
          {children}
        </ModernLayout>
      </div>
    </div>
  );
}
