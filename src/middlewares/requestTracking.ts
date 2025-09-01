import { Request, Response, NextFunction } from "express";
import { httpRequestsCounter } from "../monitoring/metrics";
import maxmind, { CityResponse, Reader } from "maxmind";

interface RequestInfo {
  ip: string;
  country: string;
  deviceType: string;
  browser: string;
  userAgent: string;
}

// Global GeoIP reader instance
let geoIPReader: Reader<CityResponse> | null = null;

// Initialize GeoIP database
export async function initGeoIP(
  dbPath: string = "./GeoLite2-City.mmdb"
): Promise<void> {
  try {
    geoIPReader = await maxmind.open<CityResponse>(dbPath);
    console.log("✅ GeoIP database loaded successfully");
  } catch (error) {
    console.error("❌ Failed to load GeoIP database:", error);
    // Fallback to null reader - country detection will return 'unknown'
    geoIPReader = null;
  }
}

// Set to track unique visitors
const uniqueVisitors = new Set<string>();

export function extractRequestInfo(req: Request): RequestInfo {
  // Get real IP address (considering proxies)
  const ip = extractIPAddress(req);

  const userAgent = req.headers["user-agent"] || "unknown";

  // Extract device type from user agent
  const deviceType = getDeviceType(userAgent);

  // Extract browser from user agent
  const browser = getBrowser(userAgent);

  // Get country from IP using MaxMind
  const country = getCountryFromIP(ip);

  return {
    ip,
    country,
    deviceType,
    browser,
    userAgent,
  };
}

function extractIPAddress(req: Request): string {
  // Get IP from various headers (considering proxies and load balancers)
  const xForwardedFor = req.headers["x-forwarded-for"];
  const xRealIP = req.headers["x-real-ip"];

  let ip: string;

  if (xForwardedFor && typeof xForwardedFor === "string") {
    // Take the first IP from x-forwarded-for (client IP)
    ip = xForwardedFor.split(",")[0].trim();
  } else if (xRealIP && typeof xRealIP === "string") {
    ip = xRealIP;
  } else {
    ip = req.connection.remoteAddress || req.socket.remoteAddress || "unknown";
  }

  // Handle IPv6 format and remove port if present
  if (ip && ip.includes(":")) {
    // IPv6 address or IPv4 with port
    if (ip.startsWith("::ffff:")) {
      // IPv4-mapped IPv6 address
      ip = ip.substring(7);
    }
    // Remove port number if present (e.g., "::1:8080" -> "::1")
    const colonCount = (ip.match(/:/g) || []).length;
    if (colonCount > 1 && ip.includes(".")) {
      ip = ip.split(":").pop() || ip;
    }
  }

  // Remove port from IPv4 addresses
  if (ip && ip.includes(".")) {
    ip = ip.split(":")[0];
  }

  return ip || "unknown";
}

function getDeviceType(userAgent: string): string {
  const ua = userAgent.toLowerCase();

  if (
    ua.includes("mobile") ||
    ua.includes("android") ||
    ua.includes("iphone")
  ) {
    return "mobile";
  } else if (ua.includes("tablet") || ua.includes("ipad")) {
    return "tablet";
  } else if (
    ua.includes("bot") ||
    ua.includes("crawler") ||
    ua.includes("spider")
  ) {
    return "bot";
  } else {
    return "desktop";
  }
}

function getBrowser(userAgent: string): string {
  const ua = userAgent.toLowerCase();

  if (ua.includes("chrome") && !ua.includes("edg")) {
    return "chrome";
  } else if (ua.includes("firefox")) {
    return "firefox";
  } else if (ua.includes("safari") && !ua.includes("chrome")) {
    return "safari";
  } else if (ua.includes("edg")) {
    return "edge";
  } else if (ua.includes("opera")) {
    return "opera";
  } else if (ua.includes("bot") || ua.includes("crawler")) {
    return "bot";
  } else {
    return "other";
  }
}

function getCountryFromIP(ip: string): string {
  // Handle unknown or invalid IPs
  if (ip === "unknown" || !isValidIP(ip)) {
    return "unknown";
  }

  // Handle private/local IP ranges
  if (isPrivateIP(ip)) {
    return "local";
  }

  // Use MaxMind GeoIP if available
  if (!geoIPReader) {
    return "unknown";
  }

  try {
    const result = geoIPReader.get(ip);

    // Try to get country from various fields
    return (
      result?.country?.names?.en ||
      result?.registered_country?.names?.en ||
      result?.represented_country?.names?.en ||
      "unknown"
    );
  } catch (error) {
    console.error("Error looking up IP with MaxMind:", error);
    return "unknown";
  }
}

function isValidIP(ip: string): boolean {
  // Basic IP validation
  if (!ip) return false;

  // IPv4 pattern
  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  // IPv6 pattern (simplified)
  const ipv6Pattern = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^::1$|^::$/;

  return ipv4Pattern.test(ip) || ipv6Pattern.test(ip);
}

function isPrivateIP(ip: string): boolean {
  // Check for private IP ranges
  if (ip.startsWith("127.")) return true; // localhost
  if (ip.startsWith("10.")) return true; // private class A
  if (ip.startsWith("192.168.")) return true; // private class C

  // Check for private class B (172.16.0.0 - 172.31.255.255)
  if (ip.startsWith("172.")) {
    const secondOctet = parseInt(ip.split(".")[1]);
    if (secondOctet >= 16 && secondOctet <= 31) {
      return true;
    }
  }

  // IPv6 local addresses
  if (ip === "::1" || ip.startsWith("fc00:") || ip.startsWith("fd00:")) {
    return true;
  }

  return false;
}

export function requestTrackingMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const startTime = Date.now();
  const requestInfo = extractRequestInfo(req);

  // Track unique visitors
  const visitorKey = `${requestInfo.ip}_${requestInfo.deviceType}`;

  // Override res.end to capture response metrics
  const originalEnd = res.end.bind(res);

  res.end = function (...args: any[]) {
    const duration = (Date.now() - startTime) / 1000;
    const route = req.route?.path || req.path || "unknown";

    // Record request metrics
    httpRequestsCounter.inc({
      method: req.method,
      route: route,
      status_code: res.statusCode.toString(),
      ip_address: requestInfo.ip,
      country: requestInfo.country,
      device_type: requestInfo.deviceType,
      browser: requestInfo.browser,
    });

    // Call original end method with all arguments
    return originalEnd(...args);
  };

  next();
}
