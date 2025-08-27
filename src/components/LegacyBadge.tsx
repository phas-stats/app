import React, { useState, useEffect } from "react";

interface LegacyBadgeProps {
  level: number;
  legacyColor: number;
  legacyAccent: number;
  legacyBackground: number;
  className?: string;
}

const badgeColors: Record<number, string> = {
  0: "#111111",
  1: "#04a818",
  2: "#cafeff",
  3: "#008aa9",
  4: "#1600a9",
  5: "#5700a8",
  6: "#aa0002",
  7: "#96591e",
  8: "#a9a9a9",
  9: "#8e6600",
};

const LegacyBadge: React.FC<LegacyBadgeProps> = ({
  level,
  legacyColor,
  legacyAccent,
  legacyBackground,
  className = "",
}) => {
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const color = badgeColors[legacyColor] || "#111111";
  // For images in the public folder
  const backgroundUrl = `/badge/background/bb-${legacyBackground}.png`;
  const accentUrl = `/badge/accent/ba-${legacyAccent}.png`;

  // Preload assets
  useEffect(() => {
    const preloadImage = (src: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => reject();
        img.src = src;
      });
    };
    const loadAssets = async () => {
      try {
        await Promise.all([
          preloadImage(backgroundUrl),
          preloadImage(accentUrl),
        ]);
        setAssetsLoaded(true);
      } catch (error) {
        setLoadError(true);
      }
    };
    loadAssets();
  }, [backgroundUrl, accentUrl]);

  if (loadError) {
    return (
      <div className={`relative inline-block ${className}`}>
        <div className="w-[400px] h-[70px] bg-gray-700 rounded flex items-center justify-center border-2 border-gray-600">
          <span className="text-3xl font-bold text-white">{level}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative inline-block w-full max-w-[400px] ${className}`}
    >
      <div
        className="relative w-full rounded flex items-center justify-center border"
        style={{
          aspectRatio: '400/70',
          backgroundImage: `url(${backgroundUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          border: `3px solid ${color}`,
          boxShadow: `0 0 8px 2px ${color}80`, // subtle glow
        }}
      >
        {/* Gradient overlay */}
        <div
          className="absolute inset-0 rounded"
          style={{
            background: `linear-gradient(90deg, ${color}33 0%, transparent 50%, ${color}33 100%)`,
            opacity: 0.25,
            pointerEvents: "none",
          }}
        />
        {/* Left Accent */}
        <img
          src={accentUrl}
          alt="accent left"
          className="absolute left-[5%] top-1/2 -translate-y-1/2 object-contain"
          draggable={false}
          style={{ 
            filter: `drop-shadow(0 0 6px ${color})`,
            width: 'clamp(20px, 8%, 40px)',
            height: 'clamp(20px, 8%, 40px)'
          }}
        />
        {/* Right Accent */}
        <img
          src={accentUrl}
          alt="accent right"
          className="absolute right-[5%] top-1/2 -translate-y-1/2 object-contain"
          draggable={false}
          style={{ 
            filter: `drop-shadow(0 0 6px ${color})`,
            width: 'clamp(20px, 8%, 40px)',
            height: 'clamp(20px, 8%, 40px)'
          }}
        />
        {/* Level Number */}
        <span
          className="relative z-10 font-bold"
          style={{
            color: "#fff",
            textShadow: `0 0 8px ${color}, 0 0 2px #000, 2px 2px 8px #000, 0 0 16px ${color}`,
            letterSpacing: 2,
            fontSize: 'clamp(24px, 5cqw, 36px)',
          }}
        >
          {level.toLocaleString()}
        </span>
        {/* Loading overlay */}
        {!assetsLoaded && (
          <div className="absolute inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center rounded">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LegacyBadge;
