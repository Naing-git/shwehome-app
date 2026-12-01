import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ListingForm } from '@/components/listings/ListingForm';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/context/AuthContext';
import { listingsApi } from '@/lib/api';
import type { ListingWritePayload } from '@/types/api';

export function EditListingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const { data: listing, isLoading, isError } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingsApi.getByIdOrSlug(id!),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    );
  }

  if (isError || !listing) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold">Listing not found</h1>
        <Link to="/dashboard" className={`${buttonVariants()} mt-4`}>
          Return to Dashboard
        </Link>
      </div>
    );
  }

  if (user && listing.owner.id !== user.id) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold">Permission denied</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You can only edit property listings that belong to your account.
        </p>
        <Link to="/dashboard" className={`${buttonVariants()} mt-4`}>
          Go to My Listings
        </Link>
      </div>
    );
  }

  const handleUpdate = async (payload: ListingWritePayload) => {
    setSubmitting(true);
    try {
      const updated = await listingsApi.update(listing.id, payload);
      toast.success('Listing updated successfully');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['listings'] }),
        queryClient.invalidateQueries({ queryKey: ['listing', listing.id] }),
        queryClient.invalidateQueries({ queryKey: ['listing', listing.slug] }),
        queryClient.invalidateQueries({ queryKey: ['locations'] }),
        queryClient.invalidateQueries({ queryKey: ['me', 'listings'] }),
      ]);
      navigate(`/listings/${updated.slug}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Manage Listing
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Edit Property Listing
        </h1>
      </div>

      <ListingForm
        mode="edit"
        initialListing={listing}
        onSubmit={handleUpdate}
        submitting={submitting}
      />
    </div>
  );
}
