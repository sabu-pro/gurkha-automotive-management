import { mkdirSync, writeFileSync } from 'node:fs';
import { generateJobPdf } from '../src/lib/pdf';
import type { Job } from '../src/lib/types';
const job: Job = {
  id: '00000000-0000-4000-8000-000000000001',
  request_id: '00000000-0000-4000-8000-000000000002',
  job_number: 'GA-2026-000001',
  customer_id: 'test',
  vehicle_id: 'test',
  customer_snapshot: {
    id: 'test',
    full_name: 'Élodie O’Connor (fictional)',
    phone: '0400 000 000',
    email: 'elodie@example.test',
    address: '12 Example Street, Testville VIC',
    reminder_consent: false,
  },
  vehicle_snapshot: {
    id: 'test',
    customer_id: 'test',
    registration: 'TEST01',
    registration_state: 'VIC',
    make: 'Toyota',
    model: 'Corolla',
    year: 2018,
    vin: 'SYNTHETIC-CHASSIS',
    odometer: 84200,
    fuel_level: '1/2',
  },
  odometer: 84200,
  fuel_level: '1/2',
  date_in: '2026-12-02',
  customer_request:
    'Scheduled service. Check brake noise when stopping at low speed. Please inspect tyre pressures and advise on any future maintenance.',
  technician_notes:
    'Completed engine oil and filter replacement. Inspected brakes, suspension and fluid levels. Adjusted tyre pressures. Road tested and confirmed normal operation.',
  technician_name: 'Test Technician',
  status: 'Completed',
  completed_date: '2026-12-02',
  next_service_date: '2027-06-02',
  version: 1,
  created_at: '2026-12-02T00:00:00Z',
};
mkdirSync('output/pdf', { recursive: true });
async function main() {
  writeFileSync('output/pdf/sample-job-card.pdf', await generateJobPdf(job));
  writeFileSync(
    'output/pdf/sample-long-job-card.pdf',
    await generateJobPdf({
      ...job,
      customer_request: Array.from(
        { length: 35 },
        (_, i) =>
          `Request ${i + 1}: Inspect the fictional vehicle and document findings for this synthetic service record.`,
      ).join('\n'),
      technician_notes: Array.from(
        { length: 90 },
        (_, i) =>
          `Inspection ${i + 1}: Checked the fictional component. Recorded results and advised on routine maintenance. No real customer information.`,
      ).join('\n'),
    }),
  );
  writeFileSync(
    'output/pdf/sample-pending-job-card.pdf',
    await generateJobPdf({
      ...job,
      status: 'Pending',
      completed_date: null,
      technician_name: '',
      technician_notes: '',
      fuel_level: null,
      customer_snapshot: { ...job.customer_snapshot, email: null, address: null },
    }),
  );
  console.log('Generated three synthetic PDF fixtures.');
}
main().catch(() => {
  console.error('PDF fixture generation failed');
  process.exitCode = 1;
});
