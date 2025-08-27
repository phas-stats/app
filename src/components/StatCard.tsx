import { useState } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  rawValue?: number;
  isTime?: boolean;
  isMoney?: boolean;
}

function StatCard({ label, value, rawValue, isTime, isMoney }: StatCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getTooltipContent = () => {
    if (isTime && rawValue !== undefined) {
      const hours = Math.floor(rawValue / 3600);
      const minutes = Math.floor((rawValue % 3600) / 60);
      const seconds = Math.floor(rawValue % 60);
      return `${hours}h ${minutes}m ${seconds}s`;
    }
    if (isMoney && rawValue !== undefined) {
      return `$${rawValue.toLocaleString()}`;
    }
    if (rawValue !== undefined) {
      return rawValue.toLocaleString();
    }
    return null;
  };

  const hasTooltip = rawValue !== undefined;

  return (
    <div
      className={`bg-gray-700 p-4 rounded-lg relative ${
        hasTooltip ? "cursor-pointer" : ""
      }`}
      onMouseEnter={() => hasTooltip && setIsHovered(true)}
      onMouseLeave={() => hasTooltip && setIsHovered(false)}
      onTouchStart={() => hasTooltip && setIsHovered(true)}
      onTouchEnd={() => hasTooltip && setIsHovered(false)}
    >
      <p className="text-sm text-gray-400 mb-1">{label}</p>
      <p className="text-lg font-semibold">{value}</p>

      {hasTooltip && isHovered && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-md shadow-lg z-10 whitespace-nowrap">
          {getTooltipContent()}
          <div className="absolute top-full left-1/2 w-0 h-0 border-l-4 border-r-4 border-b-0 border-t-4 border-gray-900 border-transparent transform -translate-x-1/2" />
        </div>
      )}
    </div>
  );
}

export default StatCard;