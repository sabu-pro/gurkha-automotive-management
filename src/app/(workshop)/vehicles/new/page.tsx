import { staff } from '@/lib/auth';
import { PageHeading } from '@/components/ui';
import { VehicleForm } from '@/components/RecordForms';
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const query = await searchParams,
    { client } = await staff();
  const { data, error } = await client
    .from('customers')
    .select('*')
    .is('archived_at', null)
    .order('full_name')
    .limit(1000);
  if (error) throw Error('Customers unavailable');
  return (
    <>
      <PageHeading title="Add vehicle" description="Link the vehicle to an existing customer." />
      <VehicleForm customers={data} customerId={query.customer} />
    </>
  );
}
