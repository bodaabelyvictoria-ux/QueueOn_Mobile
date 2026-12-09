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
    PostgrestVersion: "14.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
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
  public: {
    Tables: {
      districts: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          district_id: string | null
          dni: string | null
          dni_url: string | null
          full_name: string
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          selfie_url: string | null
          verification_status: string
        }
        Insert: {
          created_at?: string
          district_id?: string | null
          dni?: string | null
          dni_url?: string | null
          full_name?: string
          id: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          selfie_url?: string | null
          verification_status?: string
        }
        Update: {
          created_at?: string
          district_id?: string | null
          dni?: string | null
          dni_url?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          selfie_url?: string | null
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
      queue_ranges: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          max_people: number | null
          min_people: number
          range_label: string
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          max_people?: number | null
          min_people: number
          range_label: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          max_people?: number | null
          min_people?: number
          range_label?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      queue_requests: {
        Row: {
          accepted_at: string | null
          additional_rate: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          district_id: string
          estimated_duration:
            | Database["public"]["Enums"]["estimated_duration_enum"]
            | null
          evidence_photo_url: string | null
          evidence_start_url: string | null
          id: string
          in_progress_at: string | null
          offered_compensation: number
          payment_method:
            | Database["public"]["Enums"]["payment_method_enum"]
            | null
          payment_status: Database["public"]["Enums"]["payment_status_enum"]
          provider_id: string | null
          provider_visual_description: string | null
          queue_range_id: string | null
          requester_id: string
          scheduled_end: string | null
          scheduled_start: string | null
          service_id: string
          status: Database["public"]["Enums"]["request_status"]
          title: string
          updated_at: string
        }
        Insert: {
          accepted_at?: string | null
          additional_rate?: number | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          district_id: string
          estimated_duration?:
            | Database["public"]["Enums"]["estimated_duration_enum"]
            | null
          evidence_photo_url?: string | null
          evidence_start_url?: string | null
          id?: string
          in_progress_at?: string | null
          offered_compensation?: number
          payment_method?:
            | Database["public"]["Enums"]["payment_method_enum"]
            | null
          payment_status?: Database["public"]["Enums"]["payment_status_enum"]
          provider_id?: string | null
          provider_visual_description?: string | null
          queue_range_id?: string | null
          requester_id: string
          scheduled_end?: string | null
          scheduled_start?: string | null
          service_id: string
          status?: Database["public"]["Enums"]["request_status"]
          title: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          additional_rate?: number | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          district_id?: string
          estimated_duration?:
            | Database["public"]["Enums"]["estimated_duration_enum"]
            | null
          evidence_photo_url?: string | null
          evidence_start_url?: string | null
          id?: string
          in_progress_at?: string | null
          offered_compensation?: number
          payment_method?:
            | Database["public"]["Enums"]["payment_method_enum"]
            | null
          payment_status?: Database["public"]["Enums"]["payment_status_enum"]
          provider_id?: string | null
          provider_visual_description?: string | null
          queue_range_id?: string | null
          requester_id?: string
          scheduled_end?: string | null
          scheduled_start?: string | null
          service_id?: string
          status?: Database["public"]["Enums"]["request_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "queue_requests_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "queue_requests_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "queue_requests_queue_range_id_fkey"
            columns: ["queue_range_id"]
            isOneToOne: false
            referencedRelation: "queue_ranges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "queue_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "queue_requests_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      ratings: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          provider_id: string
          request_id: string
          requester_id: string
          stars: number
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          provider_id: string
          request_id: string
          requester_id: string
          stars: number
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          provider_id?: string
          request_id?: string
          requester_id?: string
          stars?: number
        }
        Relationships: [
          {
            foreignKeyName: "ratings_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: true
            referencedRelation: "queue_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      resend_api_key: {
        Row: {
          secret: string | null
        }
        Insert: {
          secret?: string | null
        }
        Update: {
          secret?: string | null
        }
        Relationships: []
      }
      service_prices: {
        Row: {
          base_price: number
          created_at: string
          district_id: string
          extra_block_price: number
          id: string
          is_active: boolean
          service_id: string
          updated_at: string
        }
        Insert: {
          base_price: number
          created_at?: string
          district_id: string
          extra_block_price: number
          id?: string
          is_active?: boolean
          service_id: string
          updated_at?: string
        }
        Update: {
          base_price?: number
          created_at?: string
          district_id?: string
          extra_block_price?: number
          id?: string
          is_active?: boolean
          service_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_prices_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_prices_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_penalties: {
        Row: {
          created_at: string
          id: string
          reason: string
          request_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          reason: string
          request_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          request_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_penalties_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "queue_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_penalties_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      process_delayed_requests: { Args: never; Returns: undefined }
    }
    Enums: {
      district_enum:
        | "miraflores"
        | "san_isidro"
        | "santiago_de_surco"
        | "san_miguel"
        | "centro_de_lima"
      estimated_duration_enum:
        | "1_hour"
        | "2_hours"
        | "4_hours"
        | "6_hours"
        | "8_hours"
        | "8_plus_hours"
      payment_method_enum: "yape" | "plin" | "cash"
      payment_status_enum: "pending" | "paid"
      queue_range_enum:
        | "0-5"
        | "6-10"
        | "11-20"
        | "21-30"
        | "31-50"
        | "51-80"
        | "81-120"
        | "120+"
      request_category:
        | "documents"
        | "event"
        | "other"
        | "migraciones"
        | "municipality"
        | "restaurant"
        | "reniec"
        | "sunarp"
        | "banco"
        | "concierto"
      request_status:
        | "open"
        | "accepted"
        | "in_progress"
        | "awaiting_confirmation"
        | "completed"
        | "cancelled"
      user_role: "requester" | "provider" | "admin"
      verification_status_enum: "pending" | "validated" | "blocked"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      district_enum: [
        "miraflores",
        "san_isidro",
        "santiago_de_surco",
        "san_miguel",
        "centro_de_lima",
      ],
      estimated_duration_enum: [
        "1_hour",
        "2_hours",
        "4_hours",
        "6_hours",
        "8_hours",
        "8_plus_hours",
      ],
      payment_method_enum: ["yape", "plin", "cash"],
      payment_status_enum: ["pending", "paid"],
      queue_range_enum: [
        "0-5",
        "6-10",
        "11-20",
        "21-30",
        "31-50",
        "51-80",
        "81-120",
        "120+",
      ],
      request_category: [
        "documents",
        "event",
        "other",
        "migraciones",
        "municipality",
        "restaurant",
        "reniec",
        "sunarp",
        "banco",
        "concierto",
      ],
      request_status: [
        "open",
        "accepted",
        "in_progress",
        "awaiting_confirmation",
        "completed",
        "cancelled",
      ],
      user_role: ["requester", "provider", "admin"],
      verification_status_enum: ["pending", "validated", "blocked"],
    },
  },
} as const
