import type { Database as Generated } from './database.generated';
import type { Customer, Vehicle } from '@/lib/types';
// PostgreSQL JSONB snapshots have a stable application shape, stronger than generic Json.
type JobTable = Generated['public']['Tables']['job_cards'];
type Functions = Generated['public']['Functions'];
type NullableArgs<T extends keyof Functions> = Omit<Functions[T], 'Args'> & {
  Args: { [K in keyof Functions[T]['Args']]: Functions[T]['Args'][K] | null };
};
export type Database = Omit<Generated, 'public'> & {
  public: Omit<Generated['public'], 'Tables' | 'Functions'> & {
    Tables: Omit<Generated['public']['Tables'], 'job_cards'> & {
      job_cards: Omit<JobTable, 'Row'> & {
        Row: Omit<JobTable['Row'], 'customer_snapshot' | 'vehicle_snapshot' | 'status'> & {
          customer_snapshot: Customer;
          vehicle_snapshot: Vehicle;
          status: 'Pending' | 'In Progress' | 'Completed';
        };
      };
    };
    Functions: Omit<Functions, 'save_job' | 'manage_reminder' | 'finish_delivery'> & {
      save_job: NullableArgs<'save_job'>;
      manage_reminder: NullableArgs<'manage_reminder'>;
      finish_delivery: NullableArgs<'finish_delivery'>;
    };
  };
};
