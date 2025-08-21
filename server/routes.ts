import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { nvdApiService } from "./services/nvdApi";
import { searchParamsSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // GET /api/cves/search - Search CVEs with filters
  app.get("/api/cves/search", async (req, res) => {
    try {
      const params = searchParamsSchema.parse(req.query);
      
      const result = await storage.searchCVEs({
        search: params.search,
        operatingSystem: params.operatingSystem,
        severity: params.severity,
        sortBy: params.sortBy,
        page: params.page,
        pageSize: params.pageSize
      });

      res.json({
        records: result.records,
        total: result.total,
        page: params.page,
        pageSize: params.pageSize,
        totalPages: Math.ceil(result.total / params.pageSize)
      });
    } catch (error) {
      console.error("Search CVEs error:", error);
      res.status(500).json({ 
        error: "Failed to search CVEs", 
        message: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // GET /api/cves/:cveId - Get specific CVE by ID
  app.get("/api/cves/:cveId", async (req, res) => {
    try {
      const { cveId } = req.params;
      
      // First check local storage
      let cve = await storage.getCVE(cveId);
      
      // If not found locally, try to fetch from NVD API
      if (!cve) {
        const nvdResponse = await nvdApiService.getCVE(cveId);
        if (nvdResponse && nvdResponse.vulnerabilities.length > 0) {
          const transformedCves = nvdApiService.transformNVDResponse(nvdResponse);
          if (transformedCves.length > 0) {
            const storedCves = await storage.storeCVEs(transformedCves);
            cve = storedCves[0];
          }
        }
      }

      if (!cve) {
        return res.status(404).json({ error: "CVE not found" });
      }

      res.json(cve);
    } catch (error) {
      console.error("Get CVE error:", error);
      res.status(500).json({ 
        error: "Failed to get CVE", 
        message: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // GET /api/sync/recent - Sync recent CVEs from NVD
  app.get("/api/sync/recent", async (req, res) => {
    try {
      const { days = "7", limit = "100" } = req.query;
      
      const nvdResponse = await nvdApiService.getRecentCVEs(
        parseInt(days as string), 
        parseInt(limit as string)
      );

      if (!nvdResponse) {
        return res.status(503).json({ error: "NVD API unavailable" });
      }

      const transformedCves = nvdApiService.transformNVDResponse(nvdResponse);
      const storedCves = await storage.storeCVEs(transformedCves);

      await storage.updateAPIStats({
        lastUpdate: new Date().toISOString(),
        apiStatus: 'connected'
      });

      res.json({
        synced: storedCves.length,
        total: nvdResponse.totalResults,
        message: `Successfully synced ${storedCves.length} CVEs`
      });
    } catch (error) {
      console.error("Sync recent CVEs error:", error);
      
      await storage.updateAPIStats({
        apiStatus: error instanceof Error && error.message.includes('Rate limit') 
          ? 'rate_limited' 
          : 'disconnected'
      });

      res.status(500).json({ 
        error: "Failed to sync CVEs", 
        message: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // GET /api/stats - Get API and database statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getAPIStats();
      const rateLimitStatus = nvdApiService.getRateLimitStatus();
      
      res.json({
        ...stats,
        rateLimit: {
          requestCount: rateLimitStatus.requestCount,
          maxRequests: 50, // or 5 without API key
          isLimited: rateLimitStatus.isLimited,
          resetTime: rateLimitStatus.windowStart + 30000 // 30 second window
        }
      });
    } catch (error) {
      console.error("Get stats error:", error);
      res.status(500).json({ 
        error: "Failed to get stats", 
        message: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // POST /api/sync/search - Search and sync CVEs from NVD API
  app.post("/api/sync/search", async (req, res) => {
    try {
      const { search, resultsPerPage = 20 } = req.body;
      
      const nvdResponse = await nvdApiService.searchCVEs({
        keywordSearch: search,
        resultsPerPage
      });

      if (!nvdResponse) {
        return res.status(503).json({ error: "NVD API unavailable" });
      }

      if (nvdResponse.vulnerabilities.length === 0) {
        return res.json({
          synced: 0,
          total: 0,
          message: "No CVEs found for search term"
        });
      }

      const transformedCves = nvdApiService.transformNVDResponse(nvdResponse);
      const storedCves = await storage.storeCVEs(transformedCves);

      res.json({
        synced: storedCves.length,
        total: nvdResponse.totalResults,
        message: `Successfully synced ${storedCves.length} CVEs`
      });
    } catch (error) {
      console.error("Search and sync CVEs error:", error);
      res.status(500).json({ 
        error: "Failed to search and sync CVEs", 
        message: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // GET /api/dashboard/stats - Get detailed dashboard statistics
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const allCves = await storage.getAllCVEs();
      const totalCves = allCves.length;
      
      // Calculate severity breakdown
      const severityBreakdown = {
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
        none: 0
      };
      
      // Calculate OS breakdown
      const osBreakdown = {
        windows: 0,
        linux: 0,
        macos: 0,
        android: 0,
        ios: 0,
        unix: 0,
        other: 0
      };
      
      allCves.forEach(cve => {
        // Severity breakdown
        if (cve.cvssScore) {
          if (cve.cvssScore >= 9.0) severityBreakdown.critical++;
          else if (cve.cvssScore >= 7.0) severityBreakdown.high++;
          else if (cve.cvssScore >= 4.0) severityBreakdown.medium++;
          else severityBreakdown.low++;
        } else {
          severityBreakdown.none++;
        }
        
        // OS breakdown
        const osNames = cve.operatingSystems || [];
        osNames.forEach(os => {
          const osLower = os.toLowerCase();
          if (osLower.includes('windows')) osBreakdown.windows++;
          else if (osLower.includes('linux')) osBreakdown.linux++;
          else if (osLower.includes('macos') || osLower.includes('mac_os')) osBreakdown.macos++;
          else if (osLower.includes('android')) osBreakdown.android++;
          else if (osLower.includes('ios')) osBreakdown.ios++;
          else if (osLower.includes('unix')) osBreakdown.unix++;
          else osBreakdown.other++;
        });
      });
      
      // Get recent CVEs count (last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const recentCves = allCves.filter(cve => 
        new Date(cve.publishedDate) > sevenDaysAgo
      ).length;
      
      const stats = await storage.getAPIStats();
      
      res.json({
        totalCves,
        severityBreakdown,
        osBreakdown,
        recentCves,
        lastUpdate: stats.lastUpdate
      });
    } catch (error) {
      console.error("Get dashboard stats error:", error);
      res.status(500).json({ 
        error: "Failed to get dashboard statistics", 
        message: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
