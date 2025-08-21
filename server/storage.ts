import { type CVERecord, type InsertCVERecord, type APIStats } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // CVE Records
  getCVE(cveId: string): Promise<CVERecord | undefined>;
  searchCVEs(params: {
    search?: string;
    operatingSystem?: string;
    severity?: string;
    sortBy?: string;
    page: number;
    pageSize: number;
  }): Promise<{ records: CVERecord[]; total: number }>;
  storeCVE(cve: InsertCVERecord): Promise<CVERecord>;
  storeCVEs(cves: InsertCVERecord[]): Promise<CVERecord[]>;
  
  // API Stats
  getAPIStats(): Promise<APIStats>;
  updateAPIStats(stats: Partial<APIStats>): Promise<APIStats>;
  getAllCVEs(): Promise<CVERecord[]>;
}

export class MemStorage implements IStorage {
  private cves: Map<string, CVERecord> = new Map();
  private apiStats: APIStats = {
    totalCves: 0,
    lastUpdate: new Date().toISOString(),
    apiStatus: 'connected'
  };

  async getCVE(cveId: string): Promise<CVERecord | undefined> {
    return Array.from(this.cves.values()).find(cve => cve.cveId === cveId);
  }

  async searchCVEs(params: {
    search?: string;
    operatingSystem?: string;
    severity?: string;
    sortBy?: string;
    page: number;
    pageSize: number;
  }): Promise<{ records: CVERecord[]; total: number }> {
    let results = Array.from(this.cves.values());

    // Apply search filter
    if (params.search) {
      const searchTerm = params.search.toLowerCase();
      results = results.filter(cve => 
        cve.cveId.toLowerCase().includes(searchTerm) ||
        cve.description.toLowerCase().includes(searchTerm)
      );
    }

    // Apply OS filter
    if (params.operatingSystem) {
      results = results.filter(cve => 
        cve.operatingSystems?.some(os => 
          os.toLowerCase().includes(params.operatingSystem!.toLowerCase())
        ) ?? false
      );
    }

    // Apply severity filter
    if (params.severity) {
      results = results.filter(cve => {
        if (!cve.cvssSeverity) return false;
        return cve.cvssSeverity.toLowerCase() === params.severity!.toLowerCase();
      });
    }

    // Apply sorting
    results.sort((a, b) => {
      switch (params.sortBy) {
        case 'published-desc':
          return new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime();
        case 'published-asc':
          return new Date(a.publishedDate).getTime() - new Date(b.publishedDate).getTime();
        case 'cvss-desc':
          return (b.cvssScore || 0) - (a.cvssScore || 0);
        case 'cvss-asc':
          return (a.cvssScore || 0) - (b.cvssScore || 0);
        case 'cve-id-desc':
          return b.cveId.localeCompare(a.cveId);
        case 'cve-id-asc':
          return a.cveId.localeCompare(b.cveId);
        default:
          return new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime();
      }
    });

    const total = results.length;
    const startIndex = (params.page - 1) * params.pageSize;
    const paginatedResults = results.slice(startIndex, startIndex + params.pageSize);

    return { records: paginatedResults, total };
  }

  async storeCVE(cve: InsertCVERecord): Promise<CVERecord> {
    const id = randomUUID();
    const record: CVERecord = { 
      ...cve, 
      id,
      cvssScore: cve.cvssScore ?? null,
      cvssSeverity: cve.cvssSeverity ?? null,
      cvssVector: cve.cvssVector ?? null,
      affectedProducts: Array.isArray(cve.affectedProducts) ? cve.affectedProducts as any[] : [],
      cpeNames: Array.isArray(cve.cpeNames) ? cve.cpeNames as string[] : [],
      operatingSystems: Array.isArray(cve.operatingSystems) ? cve.operatingSystems as string[] : [],
      references: Array.isArray(cve.references) ? cve.references as any[] : [],
      rawData: cve.rawData || {}
    };
    this.cves.set(id, record);
    return record;
  }

  async storeCVEs(cves: InsertCVERecord[]): Promise<CVERecord[]> {
    const records = await Promise.all(cves.map(cve => this.storeCVE(cve)));
    this.apiStats.totalCves = this.cves.size;
    return records;
  }

  async getAPIStats(): Promise<APIStats> {
    return { ...this.apiStats, totalCves: this.cves.size };
  }

  async updateAPIStats(stats: Partial<APIStats>): Promise<APIStats> {
    this.apiStats = { ...this.apiStats, ...stats };
    return this.apiStats;
  }

  async getAllCVEs(): Promise<CVERecord[]> {
    return Array.from(this.cves.values());
  }
}

export const storage = new MemStorage();
