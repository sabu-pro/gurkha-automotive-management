export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.1';
  };
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string;
          actor_id: string | null;
          changes: Json | null;
          created_at: string;
          entity: string;
          entity_id: string;
          id: string;
          reason: string | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id?: string | null;
          changes?: Json | null;
          created_at?: string;
          entity: string;
          entity_id: string;
          id?: string;
          reason?: string | null;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          changes?: Json | null;
          created_at?: string;
          entity?: string;
          entity_id?: string;
          id?: string;
          reason?: string | null;
        };
        Relationships: [];
      };
      customers: {
        Row: {
          address: string | null;
          archived_at: string | null;
          consent_at: string | null;
          created_at: string;
          date_of_birth: string | null;
          email: string | null;
          full_name: string;
          id: string;
          phone: string;
          phone_normalised: string | null;
          reminder_consent: boolean;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          archived_at?: string | null;
          consent_at?: string | null;
          created_at?: string;
          date_of_birth?: string | null;
          email?: string | null;
          full_name: string;
          id?: string;
          phone: string;
          phone_normalised?: never;
          reminder_consent?: boolean;
          updated_at?: string;
        };
        Update: {
          address?: string | null;
          archived_at?: string | null;
          consent_at?: string | null;
          created_at?: string;
          date_of_birth?: string | null;
          email?: string | null;
          full_name?: string;
          id?: string;
          phone?: string;
          phone_normalised?: never;
          reminder_consent?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      job_cards: {
        Row: {
          archived_at: string | null;
          completed_date: string | null;
          created_at: string;
          created_by: string;
          customer_id: string;
          customer_request: string;
          customer_snapshot: NonNullable<Json>;
          date_in: string;
          fuel_level: string | null;
          id: string;
          job_number: string;
          next_service_date: string | null;
          odometer: number;
          request_id: string;
          status: string;
          technician_name: string;
          technician_notes: string;
          updated_at: string;
          vehicle_id: string;
          vehicle_snapshot: NonNullable<Json>;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          completed_date?: string | null;
          created_at?: string;
          created_by: string;
          customer_id: string;
          customer_request: string;
          customer_snapshot: NonNullable<Json>;
          date_in: string;
          fuel_level?: string | null;
          id?: string;
          job_number?: string;
          next_service_date?: string | null;
          odometer: number;
          request_id: string;
          status?: string;
          technician_name?: string;
          technician_notes?: string;
          updated_at?: string;
          vehicle_id: string;
          vehicle_snapshot: NonNullable<Json>;
          version?: number;
        };
        Update: {
          archived_at?: string | null;
          completed_date?: string | null;
          created_at?: string;
          created_by?: string;
          customer_id?: string;
          customer_request?: string;
          customer_snapshot?: NonNullable<Json>;
          date_in?: string;
          fuel_level?: string | null;
          id?: string;
          job_number?: string;
          next_service_date?: string | null;
          odometer?: number;
          request_id?: string;
          status?: string;
          technician_name?: string;
          technician_notes?: string;
          updated_at?: string;
          vehicle_id?: string;
          vehicle_snapshot?: NonNullable<Json>;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'job_cards_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'staff_profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'job_cards_customer_id_fkey';
            columns: ['customer_id'];
            isOneToOne: false;
            referencedRelation: 'customers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'job_cards_vehicle_id_fkey';
            columns: ['vehicle_id'];
            isOneToOne: false;
            referencedRelation: 'vehicles';
            referencedColumns: ['id'];
          },
        ];
      };
      reminder_scheduler_state: {
        Row: {
          claimed: number;
          failed: number;
          id: string;
          last_finished_at: string | null;
          last_started_at: string;
          outcome: string;
          sent: number;
        };
        ComputedFields: never;
        Insert: {
          claimed?: number;
          failed?: number;
          id: string;
          last_finished_at?: string | null;
          last_started_at: string;
          outcome: string;
          sent?: number;
        };
        Update: {
          claimed?: number;
          failed?: number;
          id?: string;
          last_finished_at?: string | null;
          last_started_at?: string;
          outcome?: string;
          sent?: number;
        };
        Relationships: [];
      };
      service_reminders: {
        Row: {
          archived_at: string | null;
          attempts: number;
          created_at: string;
          customer_id: string;
          delivery_mode: string | null;
          delivery_payload: Json | null;
          first_attempt_at: string | null;
          id: string;
          job_card_id: string;
          last_attempt_at: string | null;
          last_error: string | null;
          lease_token: string | null;
          provider_message_id: string | null;
          retry_safe: boolean;
          scheduled_date: string;
          sent_at: string | null;
          status: string;
          updated_at: string;
          vehicle_id: string;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          attempts?: number;
          created_at?: string;
          customer_id: string;
          delivery_mode?: string | null;
          delivery_payload?: Json | null;
          first_attempt_at?: string | null;
          id?: string;
          job_card_id: string;
          last_attempt_at?: string | null;
          last_error?: string | null;
          lease_token?: string | null;
          provider_message_id?: string | null;
          retry_safe?: boolean;
          scheduled_date: string;
          sent_at?: string | null;
          status?: string;
          updated_at?: string;
          vehicle_id: string;
        };
        Update: {
          archived_at?: string | null;
          attempts?: number;
          created_at?: string;
          customer_id?: string;
          delivery_mode?: string | null;
          delivery_payload?: Json | null;
          first_attempt_at?: string | null;
          id?: string;
          job_card_id?: string;
          last_attempt_at?: string | null;
          last_error?: string | null;
          lease_token?: string | null;
          provider_message_id?: string | null;
          retry_safe?: boolean;
          scheduled_date?: string;
          sent_at?: string | null;
          status?: string;
          updated_at?: string;
          vehicle_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'service_reminders_customer_id_fkey';
            columns: ['customer_id'];
            isOneToOne: false;
            referencedRelation: 'customers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'service_reminders_job_card_id_fkey';
            columns: ['job_card_id'];
            isOneToOne: true;
            referencedRelation: 'job_cards';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'service_reminders_vehicle_id_fkey';
            columns: ['vehicle_id'];
            isOneToOne: false;
            referencedRelation: 'vehicles';
            referencedColumns: ['id'];
          },
        ];
      };
      staff_profiles: {
        Row: {
          active: boolean;
          created_at: string;
          full_name: string;
          id: string;
          role: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          created_at?: string;
          full_name: string;
          id: string;
          role?: string;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          full_name?: string;
          id?: string;
          role?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      vehicles: {
        Row: {
          archived_at: string | null;
          created_at: string;
          customer_id: string;
          fuel_level: string | null;
          id: string;
          make: string;
          model: string;
          odometer: number;
          registration: string;
          registration_normalised: string | null;
          registration_state: string;
          updated_at: string;
          vin: string | null;
          year: number | null;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          created_at?: string;
          customer_id: string;
          fuel_level?: string | null;
          id?: string;
          make: string;
          model: string;
          odometer?: number;
          registration: string;
          registration_normalised?: never;
          registration_state?: string;
          updated_at?: string;
          vin?: string | null;
          year?: number | null;
        };
        Update: {
          archived_at?: string | null;
          created_at?: string;
          customer_id?: string;
          fuel_level?: string | null;
          id?: string;
          make?: string;
          model?: string;
          odometer?: number;
          registration?: string;
          registration_normalised?: never;
          registration_state?: string;
          updated_at?: string;
          vin?: string | null;
          year?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'vehicles_customer_id_fkey';
            columns: ['customer_id'];
            isOneToOne: false;
            referencedRelation: 'customers';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      check_rate_limit: {
        Args: { p_key: string; p_max: number; p_seconds: number };
        Returns: boolean;
      };
      claim_reminders: {
        Args: { p_limit?: number };
        Returns: {
          archived_at: string | null;
          attempts: number;
          created_at: string;
          customer_id: string;
          delivery_mode: string | null;
          delivery_payload: Json | null;
          first_attempt_at: string | null;
          id: string;
          job_card_id: string;
          last_attempt_at: string | null;
          last_error: string | null;
          lease_token: string | null;
          provider_message_id: string | null;
          retry_safe: boolean;
          scheduled_date: string;
          sent_at: string | null;
          status: string;
          updated_at: string;
          vehicle_id: string;
        }[];
        SetofOptions: {
          from: '*';
          to: 'service_reminders';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      finish_delivery: {
        Args: {
          p_error?: string;
          p_id: string;
          p_lease: string;
          p_provider_id: string;
          p_retry_safe?: boolean;
        };
        Returns: undefined;
      };
      manage_record: {
        Args: {
          p_action: string;
          p_dummy?: boolean;
          p_expected: Json;
          p_id: string;
          p_reason: string;
          p_table: string;
        };
        Returns: undefined;
      };
      manage_reminder: {
        Args: { p_action: string; p_date?: string; p_id: string };
        Returns: undefined;
      };
      normalise_phone: { Args: { value: string }; Returns: string };
      prepare_delivery: {
        Args: { p_id: string; p_lease: string; p_mode: string; p_payload: Json };
        Returns: Json;
      };
      record_dependencies: {
        Args: { p_id: string; p_table: string };
        Returns: Json;
      };
      save_job: {
        Args: {
          p_data: Json;
          p_id?: string;
          p_reason?: string;
          p_version?: number;
        };
        Returns: string;
      };
      search_records: {
        Args: { p_query: string };
        Returns: {
          customer_id: string;
          customer_name: string;
          email: string;
          job_id: string;
          job_number: string;
          make: string;
          model: string;
          phone: string;
          registration: string;
          vehicle_id: string;
        }[];
      };
      set_staff_access: {
        Args: { p_active: boolean; p_id: string; p_role: string };
        Returns: undefined;
      };
      unsubscribe_customer: { Args: { p_id: string }; Returns: undefined };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
