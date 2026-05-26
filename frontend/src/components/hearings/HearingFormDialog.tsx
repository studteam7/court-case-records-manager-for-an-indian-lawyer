import { useState, useEffect } from 'react';
import { useAddHearingEvent, useUpdateHearingEvent } from '../../hooks/useHearings';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import type { HearingEvent } from '../../backend';

interface HearingFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseId: string;
  hearing?: HearingEvent;
}

export default function HearingFormDialog({
  open,
  onOpenChange,
  caseId,
  hearing,
}: HearingFormDialogProps) {
  const isEditMode = !!hearing;
  const addHearing = useAddHearingEvent();
  const updateHearing = useUpdateHearingEvent();

  const [formData, setFormData] = useState({
    hearingDate: '',
    purpose: '',
    outcome: '',
    nextDate: '',
  });

  useEffect(() => {
    if (hearing) {
      setFormData({
        hearingDate: new Date(Number(hearing.hearingDate) / 1000000).toISOString().split('T')[0],
        purpose: hearing.purpose,
        outcome: hearing.outcome || '',
        nextDate: hearing.nextDate
          ? new Date(Number(hearing.nextDate) / 1000000).toISOString().split('T')[0]
          : '',
      });
    } else {
      setFormData({
        hearingDate: '',
        purpose: '',
        outcome: '',
        nextDate: '',
      });
    }
  }, [hearing, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.hearingDate) {
      toast.error('Please select a hearing date');
      return;
    }
    if (!formData.purpose.trim()) {
      toast.error('Please enter the purpose of the hearing');
      return;
    }

    const now = BigInt(Date.now() * 1000000);
    const hearingDateMs = new Date(formData.hearingDate).getTime() * 1000000;
    const nextDateMs = formData.nextDate
      ? new Date(formData.nextDate).getTime() * 1000000
      : undefined;

    const hearingData: HearingEvent = {
      eventId: isEditMode ? hearing.eventId : `hearing_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      caseId,
      hearingDate: BigInt(hearingDateMs),
      purpose: formData.purpose.trim(),
      outcome: formData.outcome.trim() || undefined,
      nextDate: nextDateMs ? BigInt(nextDateMs) : undefined,
      createdAt: isEditMode ? hearing.createdAt : now,
    };

    try {
      if (isEditMode) {
        await updateHearing.mutateAsync(hearingData);
        toast.success('Hearing updated successfully');
      } else {
        await addHearing.mutateAsync(hearingData);
        toast.success('Hearing added successfully');
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(isEditMode ? 'Failed to update hearing' : 'Failed to add hearing');
      console.error('Form submit error:', error);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Hearing' : 'Add Hearing'}</DialogTitle>
          <DialogDescription>
            {isEditMode ? 'Update hearing information' : 'Record a new hearing or event for this case'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="hearingDate">
              Hearing Date <span className="text-destructive">*</span>
            </Label>
            <Input
              id="hearingDate"
              type="date"
              value={formData.hearingDate}
              onChange={(e) => handleChange('hearingDate', e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="purpose">
              Purpose <span className="text-destructive">*</span>
            </Label>
            <Input
              id="purpose"
              value={formData.purpose}
              onChange={(e) => handleChange('purpose', e.target.value)}
              placeholder="e.g., Arguments, Evidence submission"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="outcome">Outcome / Notes</Label>
            <Textarea
              id="outcome"
              value={formData.outcome}
              onChange={(e) => handleChange('outcome', e.target.value)}
              placeholder="What happened during the hearing..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nextDate">Next Hearing Date</Label>
            <Input
              id="nextDate"
              type="date"
              value={formData.nextDate}
              onChange={(e) => handleChange('nextDate', e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={addHearing.isPending || updateHearing.isPending}
              className="flex-1"
            >
              {addHearing.isPending || updateHearing.isPending
                ? isEditMode
                  ? 'Updating...'
                  : 'Adding...'
                : isEditMode
                ? 'Update Hearing'
                : 'Add Hearing'}
            </Button>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
