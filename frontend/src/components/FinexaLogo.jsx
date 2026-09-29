import React from 'react';

export default function FinexaLogo({ size = 40, className = '' }) {
  const radius = Math.round(size * 0.28);
  const iconSize = Math.round(size * 0.68);

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
        borderRadius: radius,
        background: 'linear-gradient(135deg, #091e42 0%, #1e3a8a 50%, #1e40af 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 16px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.4)',
        border: '1px solid rgba(255, 255, 255, 0.22)',
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0
      }}
    >
      {/* Dynamic Ambient Background Glow */}
      <div
        style={{
          position: 'absolute',
          top: '-20%',
          right: '-20%',
          width: '75%',
          height: '75%',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.5) 0%, rgba(37, 99, 235, 0) 70%)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-20%',
          left: '-20%',
          width: '60%',
          height: '60%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.35) 0%, rgba(30, 58, 138, 0) 70%)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }}
      />

      {/* 
        Custom Finexa AI Logo:
        - Left: Stylized bold 'F' (Finexa / Finance)
        - Right: Interlocking dynamic 'X' (Nexus / Precision)
        - Top-Right: Brilliant AI intelligence node (AI)
      */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox='0 0 36 36'
        fill='none'
        xmlns='http://www.w3.org/2000/svg'
        style={{ position: 'relative', zIndex: 2 }}
      >
        <defs>
          {/* Primary 'F' Solid & Clean White-Silver Gradient */}
          <linearGradient id='fnx-f-grad' x1='6' y1='5' x2='18' y2='31' gradientUnits='userSpaceOnUse'>
            <stop offset='0%' stopColor='#ffffff' />
            <stop offset='100%' stopColor='#e2e8f0' />
          </linearGradient>

          {/* Dynamic 'X' Electric Cyan & Sapphire Gradient */}
          <linearGradient id='fnx-x-grad-1' x1='16' y1='6' x2='30' y2='30' gradientUnits='userSpaceOnUse'>
            <stop offset='0%' stopColor='#38bdf8' />
            <stop offset='60%' stopColor='#60a5fa' />
            <stop offset='100%' stopColor='#818cf8' />
          </linearGradient>

          {/* AI Precision Core Spark */}
          <linearGradient id='fnx-spark-grad' x1='24' y1='3' x2='32' y2='11' gradientUnits='userSpaceOnUse'>
            <stop offset='0%' stopColor='#a5f3fc' />
            <stop offset='100%' stopColor='#38bdf8' />
          </linearGradient>
        </defs>

        {/* 1. The 'F' Pillar & Crossbars (Foundation of Finance) */}
        {/* Main Stem */}
        <rect
          x='5'
          y='6'
          width='5.5'
          height='24'
          rx='2.75'
          fill='url(#fnx-f-grad)'
        />
        {/* Top 'F' Bar */}
        <path
          d='M10.5 6H19C20.38 6 21.5 7.12 21.5 8.5C21.5 9.88 20.38 11 19 11H10.5V6Z'
          fill='url(#fnx-f-grad)'
        />
        {/* Middle 'F' Bar */}
        <path
          d='M10.5 15H16.5C17.6 15 18.5 15.9 18.5 17C18.5 18.1 17.6 19 16.5 19H10.5V15Z'
          fill='url(#fnx-f-grad)'
        />

        {/* 2. The 'X' Interlocking Element (The 'X' in FineXa) */}
        {/* Forward Diagonal of X */}
        <path
          d='M18 29.5C17.3 29.5 16.65 29.1 16.3 28.5C15.65 27.35 16.05 25.9 17.2 25.25L28.2 18.75C29.35 18.1 30.8 18.5 31.45 19.65C32.1 20.8 31.7 22.25 30.55 22.9L19.55 29.4C19.05 29.45 18.5 29.5 18 29.5Z'
          fill='url(#fnx-x-grad-1)'
        />
        {/* Counter Diagonal of X */}
        <path
          d='M29.5 29.5C28.95 29.5 28.45 29.25 28.1 28.75L19.2 15.75C18.45 14.65 18.75 13.15 19.85 12.4C20.95 11.65 22.45 11.95 23.2 13.05L32.1 26.05C32.85 27.15 32.55 28.65 31.45 29.4C30.85 29.45 30.15 29.5 29.5 29.5Z'
          fill='url(#fnx-x-grad-1)'
        />

        {/* 3. The 'AI' Intelligence Node (Crown Spark of AI) */}
        <path
          d='M27 4.5C27 3.67 27.67 3 28.5 3C29.33 3 30 3.67 30 4.5C30 5.33 29.33 6 28.5 6C27.67 6 27 5.33 27 4.5Z'
          fill='url(#fnx-spark-grad)'
        />
        <circle cx='28.5' cy='4.5' r='1.5' fill='#ffffff' />
      </svg>
    </div>
  );
}