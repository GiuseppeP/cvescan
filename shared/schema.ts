import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, json, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const cveRecords = pgTable("cve_records", {
  id: varchar("id").primaryKey(),
  cveId: varchar("cve_id").notNull().unique(),
  description: text("description").notNull(),
  publishedDate: timestamp("published_date").notNull(),
  lastModifiedDate: timestamp("last_modified_date").notNull(),
  cvssScore: real("cvss_score"),
  cvssSeverity: varchar("cvss_severity"),
  cvssVector: text("cvss_vector"),
  affectedProducts: json("affected_products").$type<AffectedProduct[]>().default([]),
  cpeNames: json("cpe_names").$type<string[]>().default([]),
  operatingSystems: json("operating_systems").$type<string[]>().default([]),
  references: json("references").$type<CVEReference[]>().default([]),
  rawData: json("raw_data"),
});

export const insertCVERecordSchema = createInsertSchema(cveRecords).omit({
  id: true,
});

export type InsertCVERecord = z.infer<typeof insertCVERecordSchema>;
export type CVERecord = typeof cveRecords.$inferSelect;

// Supporting types
export interface AffectedProduct {
  vendor: string;
  product: string;
  versions?: string[];
  platforms?: string[];
}

export interface CVEReference {
  url: string;
  name?: string;
  tags?: string[];
}

export interface CVSSMetrics {
  baseScore: number;
  baseSeverity: string;
  vectorString: string;
  exploitabilityScore?: number;
  impactScore?: number;
}

export interface NVDCVEResponse {
  resultsPerPage: number;
  startIndex: number;
  totalResults: number;
  format: string;
  version: string;
  timestamp: string;
  vulnerabilities: NVDVulnerability[];
}

export interface NVDVulnerability {
  cve: {
    id: string;
    sourceIdentifier: string;
    published: string;
    lastModified: string;
    vulnStatus: string;
    descriptions: Array<{
      lang: string;
      value: string;
    }>;
    metrics?: {
      cvssMetricV31?: Array<{
        source: string;
        type: string;
        cvssData: CVSSMetrics;
      }>;
      cvssMetricV30?: Array<{
        source: string;
        type: string;
        cvssData: CVSSMetrics;
      }>;
    };
    configurations?: Array<{
      nodes: Array<{
        operator: string;
        negate?: boolean;
        cpeMatch: Array<{
          vulnerable: boolean;
          criteria: string;
          versionStartIncluding?: string;
          versionEndExcluding?: string;
        }>;
      }>;
    }>;
    references: Array<{
      url: string;
      source: string;
      tags?: string[];
    }>;
  };
}

export const searchParamsSchema = z.object({
  search: z.string().optional(),
  operatingSystem: z.string().optional(),
  severity: z.string().optional(),
  sortBy: z.enum(['published-desc', 'published-asc', 'cvss-desc', 'cvss-asc', 'cve-id-desc', 'cve-id-asc']).default('published-desc'),
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(10).max(100).default(20),
});

export type SearchParams = z.infer<typeof searchParamsSchema>;

export const apiStatsSchema = z.object({
  totalCves: z.number(),
  lastUpdate: z.string(),
  apiStatus: z.enum(['connected', 'disconnected', 'rate_limited']),
});

export type APIStats = z.infer<typeof apiStatsSchema>;
