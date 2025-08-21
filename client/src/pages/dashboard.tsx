import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, 
  AlertTriangle, 
  Database, 
  Clock, 
  TrendingUp, 
  Activity,
  Server,
  RefreshCw,
  BarChart3,
  PieChart
} from "lucide-react";
import { useState } from "react";
import type { APIStatsResponse, CVESearchResult } from "@/lib/types";

interface DashboardStats {
  totalCves: number;
  severityBreakdown: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    none: number;
  };
  osBreakdown: {
    windows: number;
    linux: number;
    macos: number;
    android: number;
    ios: number;
    unix: number;
    other: number;
  };
  recentCves: number;
  lastUpdate: string;
}

export default function Dashboard() {
  const [isSyncing, setIsSyncing] = useState(false);
  const { toast } = useToast();

  // Fetch API stats
  const { data: apiStats, refetch: refetchStats } = useQuery<APIStatsResponse>({
    queryKey: ["/api/stats"],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Fetch dashboard statistics
  const { data: dashboardStats, isLoading: statsLoading, refetch: refetchDashboard } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
    refetchInterval: 60000 // Refresh every minute
  });

  // Fetch recent CVEs for trend analysis
  const { data: recentCves } = useQuery<CVESearchResult>({
    queryKey: ["/api/cves/search", { sortBy: "published-desc", pageSize: 10 }]
  });

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch("/api/sync/recent");
      const data = await response.json();
      
      if (response.ok) {
        toast({
          title: "Sync Complete",
          description: `Synced ${data.synced} CVEs`
        });
        refetchStats();
        refetchDashboard();
      } else {
        throw new Error(data.message || "Sync failed");
      }
    } catch (error) {
      toast({
        title: "Sync Failed", 
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive"
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'text-red-600 dark:text-red-400';
      case 'high': return 'text-orange-600 dark:text-orange-400';
      case 'medium': return 'text-yellow-600 dark:text-yellow-400';
      case 'low': return 'text-green-600 dark:text-green-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getSeverityBg = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-100 dark:bg-red-900/20';
      case 'high': return 'bg-orange-100 dark:bg-orange-900/20';
      case 'medium': return 'bg-yellow-100 dark:bg-yellow-900/20';
      case 'low': return 'bg-green-100 dark:bg-green-900/20';
      default: return 'bg-gray-100 dark:bg-gray-900/20';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">CVE Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Comprehensive overview of vulnerability data and system status
          </p>
        </div>
        <Button 
          onClick={handleManualSync} 
          disabled={isSyncing}
          className="flex items-center gap-2"
          data-testid="button-sync"
        >
          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'Syncing...' : 'Sync CVEs'}
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total CVEs</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-cves">
              {apiStats?.totalCves?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Vulnerability records in database
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Status</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-api-status">
              <span className={`capitalize ${
                apiStats?.apiStatus === 'connected' 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-red-600 dark:text-red-400'
              }`}>
                {apiStats?.apiStatus || 'Unknown'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              NVD API connection status
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rate Limit</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-rate-limit">
              {apiStats?.rateLimit?.requestCount || 0}/{apiStats?.rateLimit?.maxRequests || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              API requests remaining
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Update</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-last-update">
              {apiStats?.lastUpdate ? new Date(apiStats.lastUpdate).toLocaleDateString() : 'Never'}
            </div>
            <p className="text-xs text-muted-foreground">
              Latest sync from NVD
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Severity Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Severity Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  { label: 'Critical', value: dashboardStats?.severityBreakdown?.critical || 0, severity: 'critical' },
                  { label: 'High', value: dashboardStats?.severityBreakdown?.high || 0, severity: 'high' },
                  { label: 'Medium', value: dashboardStats?.severityBreakdown?.medium || 0, severity: 'medium' },
                  { label: 'Low', value: dashboardStats?.severityBreakdown?.low || 0, severity: 'low' }
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${getSeverityBg(item.severity)}`} />
                      <span className="font-medium">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${getSeverityColor(item.severity)}`}>
                        {item.value.toLocaleString()}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({((item.value / (apiStats?.totalCves || 1)) * 100).toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Operating System Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <div className="space-y-3">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  { label: 'Windows', value: dashboardStats?.osBreakdown?.windows || 0 },
                  { label: 'Linux', value: dashboardStats?.osBreakdown?.linux || 0 },
                  { label: 'macOS', value: dashboardStats?.osBreakdown?.macos || 0 },
                  { label: 'Android', value: dashboardStats?.osBreakdown?.android || 0 },
                  { label: 'iOS', value: dashboardStats?.osBreakdown?.ios || 0 },
                  { label: 'Other', value: dashboardStats?.osBreakdown?.other || 0 }
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="font-medium">{item.label}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-blue-600 dark:bg-blue-400 h-2 rounded-full" 
                          style={{ 
                            width: `${Math.min(100, (item.value / (apiStats?.totalCves || 1)) * 100)}%` 
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium w-12 text-right">
                        {item.value.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent CVEs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Recently Published CVEs
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!recentCves?.records ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {recentCves.records.slice(0, 5).map((cve) => (
                <div 
                  key={cve.id} 
                  className="flex items-start justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                  data-testid={`card-recent-cve-${cve.cveId}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-mono font-medium text-blue-600 dark:text-blue-400">
                        {cve.cveId}
                      </span>
                      {cve.cvssScore && (
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          cve.cvssScore >= 9 ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                          cve.cvssScore >= 7 ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400' :
                          cve.cvssScore >= 4 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' :
                          'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                        }`}>
                          {cve.cvssScore.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {cve.description}
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground ml-4">
                    {new Date(cve.publishedDate).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}