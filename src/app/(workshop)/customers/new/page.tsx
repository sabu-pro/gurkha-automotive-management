import { PageHeading } from '@/components/ui';
import { CustomerForm } from '@/components/RecordForms';
export default function Page() {
  return (
    <>
      <PageHeading
        title="Add customer"
        description="Keep contact details accurate and record reminder consent."
      />
      <CustomerForm />
    </>
  );
}
