import { Request, Response, NextFunction } from "express";
import { httpRequestsCounter } from "../monitoring/metrics";

interface RequestInfo {
  ip: string;
  deviceType: string;
  browser: string;
  userAgent: string;
}

const uniqueVisitors = new Set<string>();

export function extractRequestInfo(req: Request): RequestInfo {
  const ip = extractIPAddress(req);
  const userAgent = req.headers["user-agent"] || "unknown";

  return {
    ip,
    deviceType: getDeviceType(userAgent),
    browser: getBrowser(userAgent),
    userAgent,
  };
}

function extractIPAddress(req: Request): string {
  const headers = [
    req.headers["x-forwarded-for"],
    req.headers["x-real-ip"],
    req.headers["cf-connecting-ip"], // Cloudflare
    req.headers["true-client-ip"], // Akamai
    req.connection?.remoteAddress,
    req.socket?.remoteAddress,
  ];

  for (const header of headers) {
    if (!header) continue;

    let ip: string;
    if (typeof header === "string") {
      ip = header.split(",")[0].trim();
    } else if (Array.isArray(header)) {
      ip = header[0].split(",")[0].trim();
    } else {
      continue;
    }

    // Clean and validate IP
    const cleanedIP = cleanIPAddress(ip);
    if (cleanedIP && cleanedIP !== "unknown") {
      return cleanedIP;
    }
  }

  return "unknown";
}

function cleanIPAddress(ip: string): string {
  if (!ip) return "unknown";

  // Remove IPv6 prefix and port numbers
  let cleaned = ip.replace(/^::ffff:/, "").split(":")[0];

  // Basic validation
  if (
    cleaned === "::1" ||
    cleaned === "127.0.0.1" ||
    cleaned === "localhost"
  ) {
    return "127.0.0.1";
  }

  // Validate IP format
  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  const ipv6Pattern = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;

  if (ipv4Pattern.test(cleaned) || ipv6Pattern.test(cleaned)) {
    return cleaned;
  }

  return "unknown";
}

function getDeviceType(userAgent: string): string {
  const ua = userAgent.toLowerCase();

  if (/(bot|crawler|spider)/i.test(ua)) return "bot";
  if (/mobile|android|iphone/i.test(ua)) return "mobile";
  if (/tablet|ipad/i.test(ua)) return "tablet";
  return "desktop";
}

function getBrowser(userAgent: string): string {
  const ua = userAgent.toLowerCase();

  if (/chrome/i.test(ua) && !/edg/i.test(ua)) return "chrome";
  if (/firefox/i.test(ua)) return "firefox";
  if (/safari/i.test(ua) && !/chrome/i.test(ua)) return "safari";
  if (/edg/i.test(ua)) return "edge";
  if (/opera/i.test(ua)) return "opera";
  if (/bot|crawler/i.test(ua)) return "bot";
  return "other";
}

export function requestTrackingMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const startTime = Date.now();
  const requestInfo = extractRequestInfo(req);

  // Track unique visitors (optional)
  const visitorKey = `${requestInfo.ip}_${requestInfo.userAgent}`;
  uniqueVisitors.add(visitorKey);

  const originalEnd = res.end.bind(res);

  res.end = function (...args: any[]) {
    const duration = Date.now() - startTime;
    const route = req.route?.path || req.baseUrl + req.path || "unknown";

    httpRequestsCounter.inc({
      method: req.method,
      route: route,
      status_code: res.statusCode.toString(),
      ip_address: requestInfo.ip,
      device_type: requestInfo.deviceType,
      browser: requestInfo.browser,
    });

    return originalEnd(...args);
  };

  next();
}

// Export default middleware for easy import
export default requestTrackingMiddleware;