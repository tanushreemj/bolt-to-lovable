export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      attendance: {
        Row: {
          att_date: string
          created_at: string
          days: number
          id: string
          note: string
          owner_id: string
          project_id: string | null
          status: string
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          att_date: string
          created_at?: string
          days?: number
          id?: string
          note?: string
          owner_id?: string
          project_id?: string | null
          status?: string
          worker_id: string
        }
        Update: {
          att_date?: string
          created_at?: string
          days?: number
          id?: string
          note?: string
          owner_id?: string
          project_id?: string | null
          status?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
        ]
      }
      auction_bids: {
        Row: {
          amount: number
          auction_id: string
          bidder_id: string
          id: string
          placed_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          auction_id: string
          bidder_id: string
          id?: string
          placed_at?: string
        }
        Update: {
          amount?: number
          auction_id?: string
          bidder_id?: string
          id?: string
          placed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "auction_bids_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
        ]
      }
      auctions: {
        Row: {
          cancel_reason: string
          created_at: string
          description: string
          ends_at: string
          id: string
          min_increment: number
          owner_id: string
          paid_until: string | null
          property_id: string
          reserve_price: number
          sale_status: string
          starting_bid: number
          starts_at: string
          status: string
          terms: string
          winner_bidder_id: string | null
          winning_bid: number | null
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string
          created_at?: string
          description?: string
          ends_at: string
          id?: string
          min_increment: number
          owner_id?: string
          paid_until?: string | null
          property_id: string
          reserve_price?: number
          sale_status?: string
          starting_bid: number
          starts_at: string
          status?: string
          terms?: string
          winner_bidder_id?: string | null
          winning_bid?: number | null
        }
        Update: {
          cancel_reason?: string
          created_at?: string
          description?: string
          ends_at?: string
          id?: string
          min_increment?: number
          owner_id?: string
          paid_until?: string | null
          property_id?: string
          reserve_price?: number
          sale_status?: string
          starting_bid?: number
          starts_at?: string
          status?: string
          terms?: string
          winner_bidder_id?: string | null
          winning_bid?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "auctions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          entity: string
          entity_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity: string
          entity_id?: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity?: string
          entity_id?: string
          id?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          address: string
          created_at: string
          email: string
          id: string
          name: string
          notes: string
          owner_id: string
          phone: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string
          created_at?: string
          email?: string
          id?: string
          name: string
          notes?: string
          owner_id?: string
          phone?: string
          user_id?: string | null
        }
        Update: {
          address?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          notes?: string
          owner_id?: string
          phone?: string
          user_id?: string | null
        }
        Relationships: []
      }
      documents: {
        Row: {
          client_id: string | null
          created_at: string
          doc_type: string
          id: string
          mime: string
          name: string
          owner_id: string
          project_id: string | null
          size_bytes: number
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          created_at?: string
          doc_type?: string
          id?: string
          mime?: string
          name: string
          owner_id?: string
          project_id?: string | null
          size_bytes?: number
          storage_path: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          doc_type?: string
          id?: string
          mime?: string
          name?: string
          owner_id?: string
          project_id?: string | null
          size_bytes?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          bill_path: string | null
          category: string
          created_at: string
          description: string
          expense_date: string
          id: string
          owner_id: string
          project_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          bill_path?: string | null
          category?: string
          created_at?: string
          description?: string
          expense_date?: string
          id?: string
          owner_id?: string
          project_id: string
        }
        Update: {
          amount?: number
          bill_path?: string | null
          category?: string
          created_at?: string
          description?: string
          expense_date?: string
          id?: string
          owner_id?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      market_rates: {
        Row: {
          as_of: string
          created_at: string
          district: string
          id: string
          locality: string
          owner_id: string | null
          property_type: string
          rate_avg: number
          rate_max: number
          rate_min: number
          source_note: string
        }
        ComputedFields: never
        Insert: {
          as_of?: string
          created_at?: string
          district: string
          id?: string
          locality: string
          owner_id?: string | null
          property_type?: string
          rate_avg?: number
          rate_max?: number
          rate_min?: number
          source_note?: string
        }
        Update: {
          as_of?: string
          created_at?: string
          district?: string
          id?: string
          locality?: string
          owner_id?: string | null
          property_type?: string
          rate_avg?: number
          rate_max?: number
          rate_min?: number
          source_note?: string
        }
        Relationships: []
      }
      materials: {
        Row: {
          category: string
          created_at: string
          id: string
          low_stock_threshold: number
          name: string
          owner_id: string
          stock_qty: number
          unit: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          low_stock_threshold?: number
          name: string
          owner_id?: string
          stock_qty?: number
          unit?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          low_stock_threshold?: number
          name?: string
          owner_id?: string
          stock_qty?: number
          unit?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          kind: string
          link: string
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          kind?: string
          link?: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          kind?: string
          link?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id: string
          phone?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone?: string
        }
        Relationships: []
      }
      project_stages: {
        Row: {
          id: string
          name: string
          progress: number
          project_id: string
          sort_order: number
          status: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          progress?: number
          project_id: string
          sort_order?: number
          status?: string
        }
        Update: {
          id?: string
          name?: string
          progress?: number
          project_id?: string
          sort_order?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_stages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          actual_end_date: string | null
          address: string
          agreement_amount: number
          budget: number
          city: string
          client_id: string | null
          created_at: string
          description: string
          expected_end_date: string | null
          id: string
          name: string
          owner_id: string
          pincode: string
          progress: number
          start_date: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          actual_end_date?: string | null
          address?: string
          agreement_amount?: number
          budget?: number
          city?: string
          client_id?: string | null
          created_at?: string
          description?: string
          expected_end_date?: string | null
          id?: string
          name: string
          owner_id?: string
          pincode?: string
          progress?: number
          start_date?: string | null
          status?: string
        }
        Update: {
          actual_end_date?: string | null
          address?: string
          agreement_amount?: number
          budget?: number
          city?: string
          client_id?: string | null
          created_at?: string
          description?: string
          expected_end_date?: string | null
          id?: string
          name?: string
          owner_id?: string
          pincode?: string
          progress?: number
          start_date?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          address: string
          amenities: string[]
          asking_price: number
          bathrooms: number
          bedrooms: number
          builtup_sqft: number
          city: string
          completion_date: string | null
          cover_image: string | null
          created_at: string
          description: string
          district: string
          floors: number
          id: string
          latitude: number | null
          locality: string
          longitude: number | null
          owner_id: string
          pincode: string
          plot_sqft: number
          project_id: string | null
          property_type: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          amenities?: string[]
          asking_price?: number
          bathrooms?: number
          bedrooms?: number
          builtup_sqft?: number
          city?: string
          completion_date?: string | null
          cover_image?: string | null
          created_at?: string
          description?: string
          district?: string
          floors?: number
          id?: string
          latitude?: number | null
          locality?: string
          longitude?: number | null
          owner_id?: string
          pincode?: string
          plot_sqft?: number
          project_id?: string | null
          property_type?: string
          status?: string
          title: string
        }
        Update: {
          address?: string
          amenities?: string[]
          asking_price?: number
          bathrooms?: number
          bedrooms?: number
          builtup_sqft?: number
          city?: string
          completion_date?: string | null
          cover_image?: string | null
          created_at?: string
          description?: string
          district?: string
          floors?: number
          id?: string
          latitude?: number | null
          locality?: string
          longitude?: number | null
          owner_id?: string
          pincode?: string
          plot_sqft?: number
          project_id?: string | null
          property_type?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "properties_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      property_images: {
        Row: {
          created_at: string
          id: string
          is_cover: boolean
          owner_id: string
          property_id: string
          sort_order: number
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_cover?: boolean
          owner_id?: string
          property_id: string
          sort_order?: number
          storage_path: string
        }
        Update: {
          created_at?: string
          id?: string
          is_cover?: boolean
          owner_id?: string
          property_id?: string
          sort_order?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_images_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_visits: {
        Row: {
          buyer_id: string
          contractor_note: string
          created_at: string
          id: string
          message: string
          owner_id: string
          property_id: string
          status: string
          visit_date: string
          visit_time: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          contractor_note?: string
          created_at?: string
          id?: string
          message?: string
          owner_id: string
          property_id: string
          status?: string
          visit_date: string
          visit_time?: string
        }
        Update: {
          buyer_id?: string
          contractor_note?: string
          created_at?: string
          id?: string
          message?: string
          owner_id?: string
          property_id?: string
          status?: string
          visit_date?: string
          visit_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_visits_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          bill_path: string | null
          created_at: string
          id: string
          material_id: string
          note: string
          owner_id: string
          project_id: string | null
          purchase_date: string
          qty: number
          supplier_id: string | null
          total_amount: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          bill_path?: string | null
          created_at?: string
          id?: string
          material_id: string
          note?: string
          owner_id?: string
          project_id?: string | null
          purchase_date?: string
          qty: number
          supplier_id?: string | null
          total_amount?: number
          unit_price: number
        }
        Update: {
          bill_path?: string | null
          created_at?: string
          id?: string
          material_id?: string
          note?: string
          owner_id?: string
          project_id?: string | null
          purchase_date?: string
          qty?: number
          supplier_id?: string | null
          total_amount?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchases_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string
          created_at: string
          email: string
          id: string
          name: string
          notes: string
          owner_id: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          created_at?: string
          email?: string
          id?: string
          name: string
          notes?: string
          owner_id?: string
          phone?: string
        }
        Update: {
          address?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          notes?: string
          owner_id?: string
          phone?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          auction_id: string | null
          client_id: string
          created_at: string
          created_by: string | null
          description: string
          id: string
          method: string
          owner_id: string
          project_id: string | null
          proof_path: string | null
          reference_no: string
          status: string
          txn_date: string
          type: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          auction_id?: string | null
          client_id: string
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          method?: string
          owner_id?: string
          project_id?: string | null
          proof_path?: string | null
          reference_no?: string
          status?: string
          txn_date?: string
          type: string
          verified_at?: string | null
        }
        Update: {
          amount?: number
          auction_id?: string | null
          client_id?: string
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          method?: string
          owner_id?: string
          project_id?: string | null
          proof_path?: string | null
          reference_no?: string
          status?: string
          txn_date?: string
          type?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_migration_map: {
        Row: {
          email: string
          full_name: string
          legacy_user_id: string
          linked_at: string | null
          phone: string
          role: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          email: string
          full_name?: string
          legacy_user_id: string
          linked_at?: string | null
          phone?: string
          role: string
          user_id?: string | null
        }
        Update: {
          email?: string
          full_name?: string
          legacy_user_id?: string
          linked_at?: string | null
          phone?: string
          role?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      worker_payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          method: string
          note: string
          owner_id: string
          pay_date: string
          project_id: string | null
          reference_no: string
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          method?: string
          note?: string
          owner_id?: string
          pay_date?: string
          project_id?: string | null
          reference_no?: string
          worker_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          method?: string
          note?: string
          owner_id?: string
          pay_date?: string
          project_id?: string | null
          reference_no?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worker_payments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "worker_payments_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
        ]
      }
      workers: {
        Row: {
          active: boolean
          created_at: string
          daily_wage: number
          id: string
          name: string
          owner_id: string
          phone: string
          project_id: string | null
          role: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          daily_wage?: number
          id?: string
          name: string
          owner_id?: string
          phone?: string
          project_id?: string | null
          role?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          daily_wage?: number
          id?: string
          name?: string
          owner_id?: string
          phone?: string
          project_id?: string | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "workers_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      advance_auction_to_next_bidder: {
        Args: { p_auction_id: string }
        Returns: Json
      }
      cancel_property_visit: { Args: { p_visit_id: string }; Returns: boolean }
      claim_legacy_user: { Args: Record<PropertyKey, never>; Returns: boolean }
      close_expired_auction: { Args: { p_auction_id: string }; Returns: Json }
      confirm_auction_sale: { Args: { p_auction_id: string }; Returns: Json }
      current_user_has_bid: { Args: { p_auction_id: string }; Returns: boolean }
      current_user_has_property_visit: {
        Args: { p_property_id: string }
        Returns: boolean
      }
      get_auction_highest_bid: {
        Args: { p_auction_id: string }
        Returns: number
      }
      link_client_account: { Args: { p_client_id: string }; Returns: boolean }
      place_auction_bid: {
        Args: { p_amount: number; p_auction_id: string }
        Returns: Json
      }
      set_auction_payment_deadline: {
        Args: { p_auction_id: string; p_paid_until: string }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
