import { useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetCase, useDeleteCase } from '../hooks/useCases';
import { useGetHearingsForCase } from '../hooks/useHearings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Edit, Trash2, Plus, Calendar, FileText, Building2, User, Users } from 'lucide-react';
import HearingsList from '../components/hearings/HearingsList';
import HearingFormDialog from '../components/hearings/HearingFormDialog';
import ConfirmDialog from '../components/feedback/ConfirmDialog';
import { toast } from 'sonner';

export default function CaseDetailPage() {
  const { caseId } = useParams({ from: '/case/$caseId' });
  const navigate = useNavigate();
  const { data: courtCase, isLoading, error } = useGetCase(caseId);
  const { data: hearings, isLoading: hearingsLoading } = useGetHearingsForCase(caseId);
  const deleteCase = useDeleteCase();

  const [showHearingDialog, setShowHearingDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleDelete = async () => {
    try {
      await deleteCase.mutateAsync(caseId);
      toast.success('Case deleted successfully');
      navigate({ to: '/' });
    } catch (error) {
      toast.error('Failed to delete case');
      console.error('Delete error:', error);
    }
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) / 1000000).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <p className="text-destructive text-center">Failed to load case details. Please try again.</p>
            <Button onClick={() => navigate({ to: '/' })} variant="outline" className="w-full mt-4">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2 mt-2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!courtCase) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">Case not found</p>
            <Button onClick={() => navigate({ to: '/' })} variant="outline">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/' })} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-start gap-3 mb-2">
            <h1 className="text-3xl font-bold text-foreground">{courtCase.title}</h1>
            <Badge variant="outline">{courtCase.status}</Badge>
          </div>
          <p className="text-muted-foreground">Case #{courtCase.caseNumber}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => navigate({ to: '/case/$caseId/edit', params: { caseId } })}
            className="gap-2"
          >
            <Edit className="w-4 h-4" />
            Edit
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowDeleteDialog(true)}
            className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Case Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Client Name</label>
              <div className="flex items-center gap-2 mt-1">
                <User className="w-4 h-4 text-muted-foreground" />
                <p className="text-foreground">{courtCase.clientName}</p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Opposing Party</label>
              <div className="flex items-center gap-2 mt-1">
                <Users className="w-4 h-4 text-muted-foreground" />
                <p className="text-foreground">{courtCase.opposingParty}</p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Court Name</label>
              <div className="flex items-center gap-2 mt-1">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <p className="text-foreground">{courtCase.courtName}</p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Case Type</label>
              <div className="flex items-center gap-2 mt-1">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <p className="text-foreground">{courtCase.caseType}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Case Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Case Number</label>
              <p className="text-foreground mt-1">{courtCase.caseNumber}</p>
            </div>
            {courtCase.cnrNumber && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">CNR Number</label>
                <p className="text-foreground mt-1">{courtCase.cnrNumber}</p>
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-muted-foreground">Filing Date</label>
              <div className="flex items-center gap-2 mt-1">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <p className="text-foreground">{formatDate(courtCase.filingDate)}</p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Stage</label>
              <p className="text-foreground mt-1">{courtCase.stage}</p>
            </div>
            {courtCase.nextHearingDate && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Next Hearing</label>
                <div className="flex items-center gap-2 mt-1">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <p className="text-foreground">{formatDate(courtCase.nextHearingDate)}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {courtCase.notes && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground whitespace-pre-wrap">{courtCase.notes}</p>
          </CardContent>
        </Card>
      )}

      <Separator />

      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Hearings & Events</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Track all hearing dates and outcomes
            </p>
          </div>
          <Button onClick={() => setShowHearingDialog(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Hearing
          </Button>
        </div>

        <HearingsList
          caseId={caseId}
          hearings={hearings || []}
          isLoading={hearingsLoading}
        />
      </div>

      <HearingFormDialog
        open={showHearingDialog}
        onOpenChange={setShowHearingDialog}
        caseId={caseId}
      />

      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDelete}
        title="Delete Case"
        description={`Are you sure you want to delete "${courtCase.title}"? This action cannot be undone and will also delete all associated hearings.`}
        confirmText="Delete"
        isLoading={deleteCase.isPending}
      />
    </div>
  );
}
