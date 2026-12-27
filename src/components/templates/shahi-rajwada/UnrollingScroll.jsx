'use client';

import React from 'react';
import JharokhaFrame from '@/src/components/invitation/shared/JharokhaFrame';

export default function UnrollingScroll({
  title = 'Family Blessings',
  subtitle = '',
  children,
  className = '',
  rollerColor = '#D4AF37',
  scrollBg = '#5A0E24',
  textColor = '#F7EEDB',
}) {
  return (
    <JharokhaFrame
      title={title}
      subtitle={subtitle}
      accentColor={rollerColor}
      primaryColor={scrollBg}
      surfaceColor={scrollBg}
      textColor={textColor}
      className={`my-4 ${className}`}
    >
      {children}
    </JharokhaFrame>
  );
}
