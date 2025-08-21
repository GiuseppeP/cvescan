export interface CVETableRow {
  id: string;
  cveId: string;
  description: string;
  cvssScore?: number;
  cvssSeverity?: string;
  affectedProducts: {
    vendor: string;
    product: string;
    versions?: string[];
  }[];
  operatingSystems: string[];
  publishedDate: string;
  lastModifiedDate: string;
}

export interface SearchFilters {
  search: string;
  operatingSystem: string;
  severity: string;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  totalPages: number;
  total: number;
}

export interface CVESearchResult {
  records: CVETableRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface APIStatsResponse {
  totalCves: number;
  lastUpdate: string;
  apiStatus: 'connected' | 'disconnected' | 'rate_limited';
  rateLimit?: {
    requestCount: number;
    maxRequests: number;
    isLimited: boolean;
    resetTime: number;
  };
}

export const SEVERITY_COLORS = {
  critical: 'bg-red-600',
  high: 'bg-orange-500',
  medium: 'bg-yellow-500',
  low: 'bg-green-600',
  none: 'bg-gray-500'
} as const;

export const SEVERITY_LABELS = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium', 
  low: 'Low',
  none: 'None'
} as const;

export const OS_ICONS = {
  windows: 'fab fa-windows',
  linux: 'fab fa-linux',
  macos: 'fab fa-apple',
  android: 'fab fa-android',
  ios: 'fab fa-apple',
  unix: 'fas fa-server'
} as const;

export const OS_COLORS = {
  windows: 'bg-blue-100 text-blue-800',
  linux: 'bg-green-100 text-green-800',
  macos: 'bg-gray-100 text-gray-800',
  android: 'bg-green-100 text-green-800',
  ios: 'bg-gray-100 text-gray-800',
  unix: 'bg-purple-100 text-purple-800'
} as const;
