import { Button } from "@/components/ui/button";
import { Loader2, Shield, RefreshCw } from "lucide-react";
import type { APIStatsResponse } from "@/lib/types";

interface CVEHeaderProps {
  apiStats?: APIStatsResponse;
  onSync?: () => void;
  isSyncing?: boolean;
}

export default function CVEHeader({ apiStats, onSync, isSyncing }: CVEHeaderProps) {
  const formatLastUpdate = (dateString?: string) => {
    if (!dateString) return "Never";
    
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      return `${diffMinutes} min ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hrs ago`;
    } else {
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays} days ago`;
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'connected': return 'bg-green-500';
      case 'rate_limited': return 'bg-yellow-500';
      case 'disconnected': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'connected': return 'API Connected';
      case 'rate_limited': return 'Rate Limited';
      case 'disconnected': return 'API Disconnected';
      default: return 'API Status Unknown';
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-3">
            <div className="bg-primary text-white rounded-lg p-2">
              <Shield className="w-5 h-5" data-testid="icon-shield" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900" data-testid="text-title">
                CVE Database Explorer
              </h1>
              <p className="text-sm text-gray-500" data-testid="text-subtitle">
                National Vulnerability Database
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-6 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <div 
                className={`w-2 h-2 rounded-full ${getStatusColor(apiStats?.apiStatus)} ${
                  apiStats?.apiStatus === 'connected' ? 'animate-pulse' : ''
                }`}
                data-testid="status-indicator"
              />
              <span data-testid="text-status">
                {getStatusText(apiStats?.apiStatus)}
              </span>
            </div>
            
            <div data-testid="text-total-cves">
              {apiStats?.totalCves?.toLocaleString() || '0'} CVEs
            </div>
            
            <div data-testid="text-last-update">
              Updated {formatLastUpdate(apiStats?.lastUpdate)}
            </div>
            
            {onSync && (
              <Button
                variant="outline"
                size="sm"
                onClick={onSync}
                disabled={isSyncing}
                data-testid="button-sync"
                className="ml-2"
              >
                {isSyncing ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                Sync
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
