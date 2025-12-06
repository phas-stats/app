export const mapIdToName: Record<string, string | null> = {
  "0": "Sunny Meadows Restricted",
  "1": "Sunny Meadows",
  "2": "Bleasdale Farmhouse",
  "3": "Camp Woodwind",
  "4": "Maple Lodge Campsite",
  "5": "Edgefield Road",
  "6": "Grafton Farmhouse",
  "7": "Prison",
  "8": null,
  "9": "Ridgeview Court",
  "10": "Brownstone High School",
  "11": "Tanglewood Drive",
  "12": "Willow Street",
  "13": null,
  "14": "Point Hope",
  "15": null,
  "42": "Nell's Diner"
};

export interface MapData {
  id: string;
  name: string;
  count: number;
  imageUrl: string;
}

export const getMapName = (mapId: string): string | null => {
  return mapIdToName[mapId];
};

export const processMapData = (mapsData: Record<string, number>): MapData[] => {
  return Object.entries(mapsData)
    .filter(([mapId, _count]) => mapIdToName[mapId] !== null)
    .map(([mapId, count]) => ({
      id: mapId,
      name: mapIdToName[mapId] as string,
      count: count as number,
      imageUrl: `/maps/${mapId}.jpg`
    }))
    .sort((a, b) => b.count - a.count);
};

export const getValidMapIds = (): string[] => {
  return Object.keys(mapIdToName).filter(id => mapIdToName[id] !== null);
};
