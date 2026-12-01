import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ListingForm } from '@/components/listings/ListingForm';
import { listingsApi } from '@/lib/api';
import type { ListingWritePayload } from '@/types/api';

export function CreateListingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (payload: ListingWritePayload) => {
    setSubmitting(true);
    try {
      const created = await listingsApi.create(payload);
      toast.success('Your property listing is now live!');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['listings'] }),
        queryClient.invalidateQueries({ queryKey: ['locations'] }),
        queryClient.invalidateQueries({ queryKey: ['me', 'listings'] }),
      ]);
      navigate(`/listings/${created.slug}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Sell or Rent Out
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Post a New Property Listing
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Publish your property directly to public search across Yangon, Mandalay, and Bago.
        </p>
      </div>

      <ListingForm mode="create" onSubmit={handleCreate} submitting={submitting} />
    </div>
  );
}
