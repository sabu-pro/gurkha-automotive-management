import { staff } from '@/lib/auth';
import { PageHeading } from '@/components/ui';
import { JobForm } from '@/components/JobForm';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const query = await searchParams,
    { client } = await staff();
  const [c, v] = await Promise.all([
    client.from('customers').select('*').is('archived_at', null).order('full_name').limit(1000),
    client.from('vehicles').select('*').is('archived_at', null).order('registration').limit(1000),
  ]);
  if (c.error || v.error) throw Error('Records unavailable');
  if (
    z.uuid().safeParse(query.vehicle).success &&
    !v.data.some((row) => row.id === query.vehicle)
  ) {
    const selected = await client
      .from('vehicles')
      .select('*')
      .eq('id', query.vehicle)
      .is('archived_at', null)
      .single();
    if (selected.data) {
      v.data.push(selected.data);
      if (!c.data.some((row) => row.id === selected.data.customer_id)) {
        const owner = await client
          .from('customers')
          .select('*')
          .eq('id', selected.data.customer_id)
          .is('archived_at', null)
          .single();
        if (owner.data) c.data.push(owner.data);
      }
    }
  }
  return (
    <>
      <PageHeading
        title="New job card"
        description="A new service visit, with every detail in one place."
      />
      <JobForm
        customers={c.data}
        vehicles={v.data}
        selectedVehicle={query.vehicle}
        newRequestId={randomUUID()}
      />
    </>
  );
}
