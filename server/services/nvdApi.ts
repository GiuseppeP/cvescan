import { type NVDCVEResponse, type InsertCVERecord } from "@shared/schema";
import { parseCPEsForOS } from "./cpeParser.js";

interface RateLimitInfo {
  requestCount: number;
  windowStart: number;
  isLimited: boolean;
}

export class NVDAPIService {
  private baseUrl = "https://services.nvd.nist.gov/rest/json/cves/2.0";
  private apiKey?: string;
  private rateLimitInfo: RateLimitInfo = {
    requestCount: 0,
    windowStart: Date.now(),
    isLimited: false
  };
  private maxRequests: number;
  private windowDuration = 30000; // 30 seconds

  constructor() {
    this.apiKey = process.env.NVD_API_KEY;
    this.maxRequests = this.apiKey ? 50 : 5; // 50 with API key, 5 without
  }

  private checkRateLimit(): boolean {
    const now = Date.now();
    
    // Reset window if 30 seconds have passed
    if (now - this.rateLimitInfo.windowStart > this.windowDuration) {
      this.rateLimitInfo.requestCount = 0;
      this.rateLimitInfo.windowStart = now;
      this.rateLimitInfo.isLimited = false;
    }

    // Check if we've exceeded the limit
    if (this.rateLimitInfo.requestCount >= this.maxRequests) {
      this.rateLimitInfo.isLimited = true;
      return false;
    }

    return true;
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async searchCVEs(params: {
    cveId?: string;
    keywordSearch?: string;
    resultsPerPage?: number;
    startIndex?: number;
    pubStartDate?: string;
    pubEndDate?: string;
  }): Promise<NVDCVEResponse | null> {
    if (!this.checkRateLimit()) {
      const waitTime = this.windowDuration - (Date.now() - this.rateLimitInfo.windowStart);
      console.warn(`Rate limit exceeded. Waiting ${waitTime}ms...`);
      await this.delay(waitTime);
    }

    try {
      const searchParams = new URLSearchParams();
      
      if (params.cveId) {
        searchParams.append('cveId', params.cveId);
      }
      if (params.keywordSearch) {
        searchParams.append('keywordSearch', params.keywordSearch);
      }
      if (params.resultsPerPage) {
        searchParams.append('resultsPerPage', params.resultsPerPage.toString());
      }
      if (params.startIndex) {
        searchParams.append('startIndex', params.startIndex.toString());
      }
      if (params.pubStartDate) {
        searchParams.append('pubStartDate', params.pubStartDate);
      }
      if (params.pubEndDate) {
        searchParams.append('pubEndDate', params.pubEndDate);
      }

      const url = `${this.baseUrl}?${searchParams.toString()}`;
      const headers: Record<string, string> = {};
      
      if (this.apiKey) {
        headers['apiKey'] = this.apiKey;
      }

      this.rateLimitInfo.requestCount++;

      const response = await fetch(url, { headers });

      if (!response.ok) {
        if (response.status === 429) {
          this.rateLimitInfo.isLimited = true;
          throw new Error('Rate limit exceeded');
        }
        throw new Error(`NVD API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('NVD API request failed:', error);
      return null;
    }
  }

  async getCVE(cveId: string): Promise<NVDCVEResponse | null> {
    return this.searchCVEs({ cveId });
  }

  async getRecentCVEs(days: number = 7, limit: number = 100): Promise<NVDCVEResponse | null> {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (days * 24 * 60 * 60 * 1000));
    
    return this.searchCVEs({
      pubStartDate: startDate.toISOString().split('T')[0] + 'T00:00:00.000',
      pubEndDate: endDate.toISOString().split('T')[0] + 'T23:59:59.999',
      resultsPerPage: limit
    });
  }

  transformNVDResponse(nvdResponse: NVDCVEResponse): InsertCVERecord[] {
    return nvdResponse.vulnerabilities.map(vuln => {
      const cve = vuln.cve;
      
      // Get English description
      const description = cve.descriptions.find(d => d.lang === 'en')?.value || 
                         cve.descriptions[0]?.value || 
                         'No description available';

      // Extract CVSS metrics (prefer v3.1, fallback to v3.0)
      const cvssV31 = cve.metrics?.cvssMetricV31?.[0];
      const cvssV30 = cve.metrics?.cvssMetricV30?.[0];
      const cvssMetric = cvssV31 || cvssV30;

      // Extract CPE names and parse for OS information
      const cpeNames: string[] = [];
      const operatingSystems: string[] = [];

      if (cve.configurations) {
        for (const config of cve.configurations) {
          for (const node of config.nodes) {
            for (const cpeMatch of node.cpeMatch) {
              if (cpeMatch.vulnerable) {
                cpeNames.push(cpeMatch.criteria);
                const os = parseCPEsForOS([cpeMatch.criteria]);
                operatingSystems.push(...os);
              }
            }
          }
        }
      }

      // Remove duplicates from OS list
      const uniqueOS = Array.from(new Set(operatingSystems));

      // Extract affected products
      const affectedProducts = this.extractAffectedProducts(cve);

      return {
        cveId: cve.id,
        description,
        publishedDate: new Date(cve.published),
        lastModifiedDate: new Date(cve.lastModified),
        cvssScore: cvssMetric?.cvssData.baseScore,
        cvssSeverity: cvssMetric?.cvssData.baseSeverity,
        cvssVector: cvssMetric?.cvssData.vectorString,
        affectedProducts,
        cpeNames,
        operatingSystems: uniqueOS,
        references: cve.references.map(ref => ({
          url: ref.url,
          name: ref.source,
          tags: ref.tags
        })),
        rawData: vuln
      };
    });
  }

  private extractAffectedProducts(cve: any): any[] {
    const products: any[] = [];
    
    if (cve.configurations) {
      for (const config of cve.configurations) {
        for (const node of config.nodes) {
          for (const cpeMatch of node.cpeMatch) {
            if (cpeMatch.vulnerable) {
              const cpeParts = cpeMatch.criteria.split(':');
              if (cpeParts.length >= 5) {
                const vendor = cpeParts[3] || 'Unknown';
                const product = cpeParts[4] || 'Unknown';
                
                // Check if this product already exists
                let existingProduct = products.find(p => 
                  p.vendor === vendor && p.product === product
                );
                
                if (!existingProduct) {
                  existingProduct = {
                    vendor: vendor.replace(/\*/g, '').replace(/_/g, ' '),
                    product: product.replace(/\*/g, '').replace(/_/g, ' '),
                    versions: [],
                    platforms: []
                  };
                  products.push(existingProduct);
                }

                // Add version information if available
                if (cpeParts[5] && cpeParts[5] !== '*') {
                  const version = cpeParts[5].replace(/\*/g, '').replace(/_/g, '.');
                  if (!existingProduct.versions.includes(version)) {
                    existingProduct.versions.push(version);
                  }
                }
              }
            }
          }
        }
      }
    }

    return products;
  }

  getRateLimitStatus(): RateLimitInfo {
    return { ...this.rateLimitInfo };
  }
}

export const nvdApiService = new NVDAPIService();
