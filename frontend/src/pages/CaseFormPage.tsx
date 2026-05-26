import { useState, useEffect } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetCase, useCreateCase, useUpdateCase } from '../hooks/useCases';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import type { CourtCase } from '../backend';

export default function CaseFormPage() {
  const params = useParams({ strict: false });
  const navigate = useNavigate();
  const caseId = 'caseId' in params ? params.caseId : undefined;
  const isEditMode = !!caseId;

  const { data: existingCase, isLoading } = useGetCase(caseId || '', { enabled: isEditMode });
  const createCase = useCreateCase();
  const updateCase = useUpdateCase();

  const [formData, setFormData] = useState({
    title: '',
    clientName: '',
    opposingParty: '',
    courtName: '',
    caseNumber: '',
    cnrNumber: '',
    caseType: '',
    filingDate: '',
    status: 'Pending',
    stage: 'Initial',
    nextHearingDate: '',
    notes: '',
  });

  useEffect(() => {
    if (existingCase) {
      setFormData({
        title: existingCase.title,
        clientName: existingCase.clientName,
        opposingParty: existingCase.opposingParty,
        courtName: existingCase.courtName,
        caseNumber: existingCase.caseNumber,
        cnrNumber: existingCase.cnrNumber || '',
        caseType: existingCase.caseType,
        filingDate: new Date(Number(existingCase.filingDate) / 1000000).toISOString().split('T')[0],
        status: existingCase.status,
        stage: existingCase.stage,
        nextHearingDate: existingCase.nextHearingDate
          ? new Date(Number(existingCase.nextHearingDate) / 1000000).toISOString().split('T')[0]
          : '',
        notes: existingCase.notes || '',
      });
    }
  }, [existingCase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Please enter a case title');
      return;
    }
    if (!formData.clientName.trim()) {
      toast.error('Please enter client name');
      return;
    }
    if (!formData.courtName.trim()) {
      toast.error('Please enter court name');
      return;
    }
    if (!formData.caseNumber.trim()) {
      toast.error('Please enter case number');
      return;
    }
    if (!formData.filingDate) {
      toast.error('Please select filing date');
      return;
    }

    const now = BigInt(Date.now() * 1000000);
    const filingDateMs = new Date(formData.filingDate).getTime() * 1000000;
    const nextHearingDateMs = formData.nextHearingDate
      ? new Date(formData.nextHearingDate).getTime() * 1000000
      : undefined;

    const caseData: CourtCase = {
      caseId: isEditMode ? existingCase!.caseId : `case_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: formData.title.trim(),
      clientName: formData.clientName.trim(),
      opposingParty: formData.opposingParty.trim(),
      courtName: formData.courtName.trim(),
      caseNumber: formData.caseNumber.trim(),
      cnrNumber: formData.cnrNumber.trim() || undefined,
      caseType: formData.caseType.trim(),
      filingDate: BigInt(filingDateMs),
      status: formData.status,
      stage: formData.stage,
      nextHearingDate: nextHearingDateMs ? BigInt(nextHearingDateMs) : undefined,
      notes: formData.notes.trim() || undefined,
      hearingEventIds: isEditMode ? existingCase!.hearingEventIds : [],
      createdAt: isEditMode ? existingCase!.createdAt : now,
      updatedAt: now,
    };

    try {
      if (isEditMode) {
        await updateCase.mutateAsync(caseData);
        toast.success('Case updated successfully');
        navigate({ to: '/case/$caseId', params: { caseId: caseData.caseId } });
      } else {
        const newCaseId = await createCase.mutateAsync(caseData);
        toast.success('Case created successfully');
        navigate({ to: '/case/$caseId', params: { caseId: newCaseId } });
      }
    } catch (error) {
      toast.error(isEditMode ? 'Failed to update case' : 'Failed to create case');
      console.error('Form submit error:', error);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (isEditMode && isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading case...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/' })} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-foreground">
          {isEditMode ? 'Edit Case' : 'Create New Case'}
        </h1>
        <p className="text-muted-foreground mt-1">
          {isEditMode ? 'Update case information' : 'Enter the details for the new case'}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Case Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">
                  Case Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  placeholder="e.g., Property Dispute - ABC vs XYZ"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="clientName">
                  Client Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="clientName"
                  value={formData.clientName}
                  onChange={(e) => handleChange('clientName', e.target.value)}
                  placeholder="Full name of client"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="opposingParty">
                  Opposing Party <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="opposingParty"
                  value={formData.opposingParty}
                  onChange={(e) => handleChange('opposingParty', e.target.value)}
                  placeholder="Name of opposing party"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="courtName">
                  Court Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="courtName"
                  value={formData.courtName}
                  onChange={(e) => handleChange('courtName', e.target.value)}
                  placeholder="e.g., Delhi High Court"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="caseNumber">
                  Case Number <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="caseNumber"
                  value={formData.caseNumber}
                  onChange={(e) => handleChange('caseNumber', e.target.value)}
                  placeholder="e.g., CS(OS) 123/2024"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cnrNumber">CNR Number</Label>
                <Input
                  id="cnrNumber"
                  value={formData.cnrNumber}
                  onChange={(e) => handleChange('cnrNumber', e.target.value)}
                  placeholder="Case Number Registry (optional)"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="caseType">
                  Case Type <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="caseType"
                  value={formData.caseType}
                  onChange={(e) => handleChange('caseType', e.target.value)}
                  placeholder="e.g., Civil, Criminal, Family"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="filingDate">
                  Filing Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="filingDate"
                  type="date"
                  value={formData.filingDate}
                  onChange={(e) => handleChange('filingDate', e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">
                  Status <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="status"
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  placeholder="e.g., Pending, Active, Closed"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stage">
                  Stage <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="stage"
                  value={formData.stage}
                  onChange={(e) => handleChange('stage', e.target.value)}
                  placeholder="e.g., Initial, Evidence, Arguments"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nextHearingDate">Next Hearing Date</Label>
                <Input
                  id="nextHearingDate"
                  type="date"
                  value={formData.nextHearingDate}
                  onChange={(e) => handleChange('nextHearingDate', e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="Additional notes, observations, or important details..."
                rows={5}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={createCase.isPending || updateCase.isPending}
                className="gap-2"
              >
                {createCase.isPending || updateCase.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground"></div>
                    {isEditMode ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    {isEditMode ? 'Update Case' : 'Create Case'}
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate({ to: '/' })}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
