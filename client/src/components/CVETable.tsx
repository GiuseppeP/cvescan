import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Eye, Link, Download, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { CVESearchResult } from "@/lib/types";
import { SEVERITY_COLORS, SEVERITY_LABELS, OS_COLORS } from "@/lib/types";

interface CVETableProps {
  data?: CVESearchResult;
  sortBy: string;
  onSort: (sortBy: string) => void;
  isLoading?: boolean;
}

export default function CVETable({ data, sortBy, onSort, isLoading }: CVETableProps) {
  const { toast } = useToast();

  const getSeverityColor = (severity?: string) => {
    if (!severity) return SEVERITY_COLORS.none;
    return SEVERITY_COLORS[severity.toLowerCase() as keyof typeof SEVERITY_COLORS] || SEVERITY_COLORS.none;
  };

  const getSeverityIcon = (severity?: string) => {
    if (!severity) return "fas fa-info";
    switch (severity.toLowerCase()) {
      case 'critical': return "fas fa-exclamation-triangle";
      case 'high': return "fas fa-exclamation";
      case 'medium': return "fas fa-minus";
      case 'low': return "fas fa-info";
      default: return "fas fa-info";
    }
  };

  const getOSColor = (os: string) => {
    return OS_COLORS[os.toLowerCase() as keyof typeof OS_COLORS] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return { main: "Today", sub: date.toLocaleDateString() };
    } else if (diffDays === 1) {
      return { main: "Yesterday", sub: date.toLocaleDateString() };
    } else if (diffDays < 30) {
      return { main: `${diffDays} days ago`, sub: date.toLocaleDateString() };
    } else {
      return { main: date.toLocaleDateString(), sub: "" };
    }
  };

  const copyLink = (cveId: string) => {
    const url = `${window.location.origin}?cve=${cveId}`;
    navigator.clipboard.writeText(url).then(() => {
      toast({
        title: "Link Copied",
        description: `CVE ${cveId} link copied to clipboard`
      });
    });
  };

  const viewDetails = (cveId: string) => {
    window.open(`https://nvd.nist.gov/vuln/detail/${cveId}`, '_blank');
  };

  if (!data && !isLoading) {
    return (
      <Card className="mb-6">
        <CardContent className="py-12 text-center">
          <div className="text-gray-500">
            <svg className="w-12 h-12 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
            </svg>
            <p className="text-lg font-medium mb-2" data-testid="text-no-data">No CVE data available</p>
            <p className="text-sm" data-testid="text-search-hint">Try searching for specific CVEs or sync recent data</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* Results Header */}
      <Card className="mb-4">
        <CardContent className="px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500" data-testid="text-results-info">
                Showing{' '}
                <span className="font-medium">
                  {data?.records.length ? (((data.page - 1) * data.pageSize) + 1) : 0}
                  -{data?.records.length ? ((data.page - 1) * data.pageSize) + data.records.length : 0}
                </span>{' '}
                of <span className="font-medium">{data?.total?.toLocaleString() || 0}</span> CVEs
              </span>
              {isLoading && (
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              )}
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">Sort by:</span>
              <Select value={sortBy} onValueChange={onSort}>
                <SelectTrigger className="w-48" data-testid="select-sort">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="published-desc">Published Date (Newest)</SelectItem>
                  <SelectItem value="published-asc">Published Date (Oldest)</SelectItem>
                  <SelectItem value="cvss-desc">CVSS Score (Highest)</SelectItem>
                  <SelectItem value="cvss-asc">CVSS Score (Lowest)</SelectItem>
                  <SelectItem value="cve-id-desc">CVE ID (Newest)</SelectItem>
                  <SelectItem value="cve-id-asc">CVE ID (Oldest)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CVE Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" data-testid="table-cves">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  CVE ID
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  CVSS Score
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Affected Products
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Published
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data?.records?.map((cve) => {
                const dateFormatted = formatDate(cve.publishedDate);
                return (
                  <tr key={cve.id} className="hover:bg-gray-50 transition-colors" data-testid={`row-cve-${cve.cveId}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-mono text-sm text-primary font-medium" data-testid={`text-cve-id-${cve.cveId}`}>
                        {cve.cveId}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        ID: {cve.cveId.split('-')[2]}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-md" data-testid={`text-description-${cve.cveId}`}>
                        {cve.description}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {cve.operatingSystems?.map((os) => (
                          <Badge 
                            key={os} 
                            variant="secondary" 
                            className={`text-xs ${getOSColor(os)}`}
                            data-testid={`badge-os-${os}`}
                          >
                            {os.charAt(0).toUpperCase() + os.slice(1)}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {cve.cvssScore !== undefined ? (
                        <div className="flex items-center space-x-2">
                          <Badge 
                            className={`${getSeverityColor(cve.cvssSeverity)} text-white text-xs font-medium`}
                            data-testid={`badge-severity-${cve.cveId}`}
                          >
                            <i className={`${getSeverityIcon(cve.cvssSeverity)} mr-1`} />
                            {cve.cvssScore.toFixed(1)}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {SEVERITY_LABELS[cve.cvssSeverity?.toLowerCase() as keyof typeof SEVERITY_LABELS] || 'Unknown'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">No CVSS</span>
                      )}
                      <div className="text-xs text-gray-400 mt-1">CVSS v3.1</div>
                    </td>
                    <td className="px-6 py-4" data-testid={`text-products-${cve.cveId}`}>
                      <div className="text-sm text-gray-900">
                        {cve.affectedProducts?.length > 0 ? (
                          <>
                            <div className="font-medium">
                              {cve.affectedProducts[0].vendor} {cve.affectedProducts[0].product}
                            </div>
                            {cve.affectedProducts.length > 1 && (
                              <div className="text-xs text-gray-500 mt-1">
                                +{cve.affectedProducts.length - 1} more products
                              </div>
                            )}
                          </>
                        ) : (
                          <span className="text-xs text-gray-400">No product info</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500" data-testid={`text-date-${cve.cveId}`}>
                      <div>{dateFormatted.main}</div>
                      {dateFormatted.sub && (
                        <div className="text-xs text-gray-400">{dateFormatted.sub}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => viewDetails(cve.cveId)}
                          className="text-primary hover:text-primary-dark"
                          data-testid={`button-view-${cve.cveId}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyLink(cve.cveId)}
                          className="text-gray-400 hover:text-gray-600"
                          data-testid={`button-copy-${cve.cveId}`}
                        >
                          <Link className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(`https://nvd.nist.gov/vuln/detail/${cve.cveId}`, '_blank')}
                          className="text-gray-400 hover:text-gray-600"
                          data-testid={`button-external-${cve.cveId}`}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              
              {data?.records?.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="text-gray-500">
                      <svg className="w-12 h-12 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                      </svg>
                      <p className="text-lg font-medium mb-2" data-testid="text-no-results">No CVEs found</p>
                      <p className="text-sm" data-testid="text-try-different">Try different search terms or filters</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
