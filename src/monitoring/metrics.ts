import { Registry, Counter, Histogram, collectDefaultMetrics } from 'prom-client';

export const registry = new Registry();

collectDefaultMetrics({ register: registry });

export const steamApiRequestsCounter = new Counter({
  name: 'steam_api_requests_total',
  help: 'Total number of requests to the Steam API',
  labelNames: ['token'],
  registers: [registry],
});

export const logCounter = new Counter({
  name: 'log_messages_total',
  help: 'Total number of log messages by level',
  labelNames: ['level'],
  registers: [registry],
});

// HTTP Request metrics
export const httpRequestsCounter = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests received',
  labelNames: ['method', 'route', 'status_code', 'ip_address', 'country', 'device_type', 'browser'],
  registers: [registry],
});
