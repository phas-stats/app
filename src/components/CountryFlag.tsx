import React from 'react';
import * as Flags from 'country-flag-icons/react/3x2';
import { resolveCountryName } from '../utils/countries';

interface CountryFlagProps {
  countryCode: string | null;
  size?: number;
}

const CountryFlag: React.FC<CountryFlagProps> = ({ countryCode, size = 24 }) => {
  if (!countryCode) return <span className="text-gray-400">Unknown</span>;

  const normalizedCode = countryCode.toUpperCase();
  const FlagComponent = Flags[normalizedCode as keyof typeof Flags];
  
  if (!FlagComponent) {
    return <span className="text-gray-400">{countryCode}</span>;
  }

  return (
    <div className="flex items-center">
      <FlagComponent 
        width={size} 
        height={size} 
        className="rounded-sm mr-2"
      />
      <span>{resolveCountryName(countryCode)}</span>
    </div>
  );
};

export default CountryFlag;