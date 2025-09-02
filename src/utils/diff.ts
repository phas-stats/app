export function isObject(item: any): item is object {
  return item && typeof item === 'object' && !Array.isArray(item);
}


export function diff(
  obj1: Record<string, any>,
  obj2: Record<string, any>
): any {
  if (!isObject(obj1) || !isObject(obj2)) {
    return obj2;
  }

  const result: any = {};

  // Iterate over keys in the new object
  for (const key in obj2) {
    if (isObject(obj2[key]) && isObject(obj1[key])) {
      const value = diff(obj1[key], obj2[key]);
      if (Object.keys(value).length > 0) {
        result[key] = value;
      }
    } else if (obj2[key] !== obj1[key]) {
      // Handle numeric values, treating NaN and undefined as 0
      if (typeof obj2[key] === 'number' || typeof obj1[key] === 'number') {
        const num1 = Number(obj1[key]) || 0;
        const num2 = Number(obj2[key]) || 0;
        if (num2 !== num1) {
          result[key] = num2 - num1;
        }
      } else {
        result[key] = obj2[key];
      }
    }
  }

  // Check for keys removed in obj2
  for (const key in obj1) {
    if (!(key in obj2)) {
      result[key] = undefined; // Or handle as a deletion, e.g., result[key] = null
    }
  }

  return result;
}
