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
      reminder_scheduler_state: {
        Row: {
          id: string;
          last_started_at: string;
          last_finished_at: string | null;
          outcome: string;
          claimed: number;
          sent: number;
          failed: number;
        };
        Insert: {
          id: string;
          last_started_at: string;
          last_finished_at?: string | null;
          outcome: string;
          claimed?: number;
          sent?: number;
          failed?: number;
        };
        Update: {
          last_finished_at?: string | null;
          outcome?: string;
          claimed?: number;
          sent?: number;
          failed?: number;
        };
        Relationships: [];
      };
      job_cards: Omit<JobTable, 'Row'> & {
        Row: { archived_at: string | null } & Omit<
          JobTable['Row'],
          'customer_snapshot' | 'vehicle_snapshot' | 'status'
        > & {
            customer_snapshot: Customer;
            vehicle_snapshot: Vehicle;
            status: 'Pending' | 'In Progress' | 'Completed';
          };
      };
    };
    Functions: Omit<Functions, 'save_job' | 'manage_reminder' | 'finish_delivery'> & {
      record_dependencies: {
        Args: { p_table: string; p_id: string };
        Returns: import('./database.generated').Json;
      };
      manage_record: {
        Args: {
          p_table: string;
          p_id: string;
          p_action: string;
          p_reason: string;
          p_expected: import('./database.generated').Json;
          p_dummy: boolean;
        };
        Returns: undefined;
      };
      save_job: NullableArgs<'save_job'>;
      manage_reminder: NullableArgs<'manage_reminder'>;
      finish_delivery: NullableArgs<'finish_delivery'>;
    };
  };
};
