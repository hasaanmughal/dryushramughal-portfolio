/** Narrow auth projection, checked against migration schema in integration tests.
 * Generate full Supabase types before adding Phase 3 data access.
 */
export type StaffDatabase = {
  public: {
    Tables: {
      staff_profiles: {
        Row: {
          id: string;
          role: "doctor" | "receptionist";
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
