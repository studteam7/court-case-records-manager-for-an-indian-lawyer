import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, Edit, Trash2, FileText } from 'lucide-react';
import HearingFormDialog from './HearingFormDialog';
import ConfirmDialog from '../feedback/ConfirmDialog';
import { useDeleteHearingEvent } from '../../hooks/useHearings';
import { toast } from 'sonner';
import type { HearingEvent } from '../../backend';

interface HearingsListProps {
  caseId: string;
  hearings: HearingEvent[];
  isLoading: boolean;
}

export default function HearingsList({ caseId, hearings, isLoading }: HearingsListProps) {
  const [editingHearing, setEditingHearing] = useState<HearingEvent | null>(null);
  const [deletingHearing, setDeletingHearing] = useState<HearingEvent | null>(null);
  const deleteHearing = useDeleteHearingEvent();

  const handleDelete = async () => {
    if (!deletingHearing) return;

    try {
      await deleteHearing.mutateAsync(deletingHearing.eventId);
      toast.success('Hearing deleted successfully');
      setDeletingHearing(null);
    } catch (error) {
      toast.error('Failed to delete hearing');
      console.error('Delete error:', error);
    }
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) / 1000000).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatDateTime = (timestamp: bigint) => {
    return new Date(Number(timestamp) / 1000000).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <Skeleton className="h-6 w-1/3 mb-2" />
              <Skeleton className="h-4 w-2/3 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (hearings.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Calendar className="w-16 h-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No hearings yet</h3>
          <p className="text-muted-foreground text-center">
            Add hearing dates and track case progress
          </p>
        </CardContent>
      </Card>
    );
  }

  // Sort hearings by date (most recent first)
  const sortedHearings = [...hearings].sort((a, b) => Number(b.hearingDate - a.hearingDate));

  return (
    <>
      <div className="space-y-4">
        {sortedHearings.map((hearing) => (
          <Card key={hearing.eventId} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-primary shrink-0" />
                    <div>
                      <p className="font-semibold text-foreground">
                        {formatDate(hearing.hearingDate)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {hearing.purpose}
                      </p>
                    </div>
                  </div>

                  {hearing.outcome && (
                    <div className="flex items-start gap-3 pl-8">
                      <FileText className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Outcome</p>
                        <p className="text-sm text-foreground">{hearing.outcome}</p>
                      </div>
                    </div>
                  )}

                  {hearing.nextDate && (
                    <div className="flex items-center gap-2 pl-8">
                      <Badge variant="outline" className="gap-1">
                        <Calendar className="w-3 h-3" />
                        Next: {formatDate(hearing.nextDate)}
                      </Badge>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingHearing(hearing)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeletingHearing(hearing)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <HearingFormDialog
        open={!!editingHearing}
        onOpenChange={(open) => !open && setEditingHearing(null)}
        caseId={caseId}
        hearing={editingHearing || undefined}
      />

      <ConfirmDialog
        open={!!deletingHearing}
        onOpenChange={(open) => !open && setDeletingHearing(null)}
        onConfirm={handleDelete}
        title="Delete Hearing"
        description="Are you sure you want to delete this hearing? This action cannot be undone."
        confirmText="Delete"
        isLoading={deleteHearing.isPending}
      />
    </>
  );
}
