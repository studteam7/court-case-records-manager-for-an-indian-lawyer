import { useState, useMemo } from 'react';
import { useGetAllCases, useDeleteCase } from '../hooks/useCases';
import { useExportData } from '../hooks/useExport';
import { downloadExportAsJson } from '../utils/exportDownload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Search, FileText, Calendar, Building2, Trash2, Download } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ConfirmDialog from '../components/feedback/ConfirmDialog';
import { toast } from 'sonner';
import type { CourtCase } from '../backend';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { data: cases, isLoading, error } = useGetAllCases();
  const deleteCase = useDeleteCase();
  const exportData = useExportData();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [courtFilter, setCourtFilter] = useState<string>('all');
  const [caseToDelete, setCaseToDelete] = useState<CourtCase | null>(null);

  const filteredCases = useMemo(() => {
    if (!cases) return [];

    return cases.filter((courtCase) => {
      const matchesSearch =
        searchQuery === '' ||
        courtCase.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        courtCase.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        courtCase.caseNumber.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'all' || courtCase.status === statusFilter;
      const matchesCourt = courtFilter === 'all' || courtCase.courtName === courtFilter;

      return matchesSearch && matchesStatus && matchesCourt;
    });
  }, [cases, searchQuery, statusFilter, courtFilter]);

  const uniqueStatuses = useMemo(() => {
    if (!cases) return [];
    return Array.from(new Set(cases.map((c) => c.status)));
  }, [cases]);

  const uniqueCourts = useMemo(() => {
    if (!cases) return [];
    return Array.from(new Set(cases.map((c) => c.courtName)));
  }, [cases]);

  const handleDelete = async () => {
    if (!caseToDelete) return;

    try {
      await deleteCase.mutateAsync(caseToDelete.caseId);
      toast.success('Case deleted successfully');
      setCaseToDelete(null);
    } catch (error) {
      toast.error('Failed to delete case');
      console.error('Delete error:', error);
    }
  };

  const handleExport = async () => {
    try {
      const exportResponse = await exportData.mutateAsync();
      downloadExportAsJson(exportResponse);
      toast.success('Export completed successfully');
    } catch (error: any) {
      console.error('Export error:', error);
      
      // Check for authorization errors
      if (error?.message?.includes('Unauthorized')) {
        toast.error('You are not authorized to export data');
      } else {
        toast.error('Failed to export data. Please try again.');
      }
    }
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) / 1000000).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <p className="text-destructive text-center">Failed to load cases. Please try again.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Cases</h1>
          <p className="text-muted-foreground mt-1">Manage and track all your court cases</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleExport}
            variant="outline"
            size="lg"
            className="gap-2"
            disabled={exportData.isPending || !cases || cases.length === 0}
          >
            <Download className="w-4 h-4" />
            {exportData.isPending ? 'Exporting...' : 'Export'}
          </Button>
          <Button onClick={() => navigate({ to: '/case/new' })} size="lg" className="gap-2">
            <Plus className="w-4 h-4" />
            New Case
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, client, or case number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {uniqueStatuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={courtFilter} onValueChange={setCourtFilter}>
              <SelectTrigger className="w-full lg:w-[200px]">
                <SelectValue placeholder="Filter by court" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courts</SelectItem>
                {uniqueCourts.map((court) => (
                  <SelectItem key={court} value={court}>
                    {court}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredCases.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {cases?.length === 0 ? 'No cases yet' : 'No cases found'}
            </h3>
            <p className="text-muted-foreground text-center mb-6">
              {cases?.length === 0
                ? 'Get started by creating your first case'
                : 'Try adjusting your search or filters'}
            </p>
            {cases?.length === 0 && (
              <Button onClick={() => navigate({ to: '/case/new' })} className="gap-2">
                <Plus className="w-4 h-4" />
                Create First Case
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredCases.map((courtCase) => (
            <Card
              key={courtCase.caseId}
              className="hover:shadow-md transition-shadow cursor-pointer group"
            >
              <CardHeader
                onClick={() => navigate({ to: '/case/$caseId', params: { caseId: courtCase.caseId } })}
              >
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg line-clamp-2 group-hover:text-primary transition-colors">
                    {courtCase.title}
                  </CardTitle>
                  <Badge variant="outline" className="shrink-0">
                    {courtCase.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{courtCase.clientName}</p>
              </CardHeader>
              <CardContent
                onClick={() => navigate({ to: '/case/$caseId', params: { caseId: courtCase.caseId } })}
              >
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <FileText className="w-4 h-4 shrink-0" />
                    <span className="truncate">{courtCase.caseNumber}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="w-4 h-4 shrink-0" />
                    <span className="truncate">{courtCase.courtName}</span>
                  </div>
                  {courtCase.nextHearingDate && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-4 h-4 shrink-0" />
                      <span>Next: {formatDate(courtCase.nextHearingDate)}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                  <span className="text-xs text-muted-foreground">
                    Filed: {formatDate(courtCase.filingDate)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCaseToDelete(courtCase);
                    }}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!caseToDelete}
        onOpenChange={(open) => !open && setCaseToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Case"
        description={`Are you sure you want to delete "${caseToDelete?.title}"? This action cannot be undone and will also delete all associated hearings.`}
        confirmText="Delete"
        isLoading={deleteCase.isPending}
      />
    </div>
  );
}
