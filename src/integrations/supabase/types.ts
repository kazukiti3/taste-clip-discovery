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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      browsing_history: {
        Row: {
          id: string
          shop_id: string
          user_id: string
          viewed_at: string | null
        }
        Insert: {
          id?: string
          shop_id: string
          user_id: string
          viewed_at?: string | null
        }
        Update: {
          id?: string
          shop_id?: string
          user_id?: string
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "browsing_history_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "browsing_history_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      camera_captures: {
        Row: {
          captured_at: string
          created_at: string | null
          device_id: string
          file_path: string
          id: string
          image_url: string
          notes: string | null
          shop_id: string
          source_type: string | null
          status: string | null
          uploaded_at: string | null
          vision_analyzed_at: string | null
          vision_error_message: string | null
          vision_has_person: boolean | null
          vision_person_count: number | null
          vision_result_json: Json | null
          vision_status: string | null
        }
        Insert: {
          captured_at: string
          created_at?: string | null
          device_id: string
          file_path: string
          id?: string
          image_url: string
          notes?: string | null
          shop_id: string
          source_type?: string | null
          status?: string | null
          uploaded_at?: string | null
          vision_analyzed_at?: string | null
          vision_error_message?: string | null
          vision_has_person?: boolean | null
          vision_person_count?: number | null
          vision_result_json?: Json | null
          vision_status?: string | null
        }
        Update: {
          captured_at?: string
          created_at?: string | null
          device_id?: string
          file_path?: string
          id?: string
          image_url?: string
          notes?: string | null
          shop_id?: string
          source_type?: string | null
          status?: string | null
          uploaded_at?: string | null
          vision_analyzed_at?: string | null
          vision_error_message?: string | null
          vision_has_person?: boolean | null
          vision_person_count?: number | null
          vision_result_json?: Json | null
          vision_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "camera_captures_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "camera_devices_v2"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "camera_captures_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "camera_captures_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      camera_devices_v2: {
        Row: {
          capture_interval_sec: number | null
          created_at: string | null
          device_name: string
          device_type: string | null
          id: string
          installation_id: string | null
          is_active: boolean | null
          last_known_media_device_id: string | null
          last_seen_at: string | null
          location_note: string | null
          platform_label: string | null
          shop_id: string
          updated_at: string | null
          user_agent: string | null
        }
        Insert: {
          capture_interval_sec?: number | null
          created_at?: string | null
          device_name: string
          device_type?: string | null
          id?: string
          installation_id?: string | null
          is_active?: boolean | null
          last_known_media_device_id?: string | null
          last_seen_at?: string | null
          location_note?: string | null
          platform_label?: string | null
          shop_id: string
          updated_at?: string | null
          user_agent?: string | null
        }
        Update: {
          capture_interval_sec?: number | null
          created_at?: string | null
          device_name?: string
          device_type?: string | null
          id?: string
          installation_id?: string | null
          is_active?: boolean | null
          last_known_media_device_id?: string | null
          last_seen_at?: string | null
          location_note?: string | null
          platform_label?: string | null
          shop_id?: string
          updated_at?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "camera_devices_v2_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "camera_devices_v2_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      camera_seat_mappings: {
        Row: {
          camera_id: string
          created_at: string | null
          height: number
          id: string
          seat_id: string
          shop_id: string
          updated_at: string | null
          width: number
          x: number
          y: number
        }
        Insert: {
          camera_id: string
          created_at?: string | null
          height?: number
          id?: string
          seat_id: string
          shop_id: string
          updated_at?: string | null
          width?: number
          x?: number
          y?: number
        }
        Update: {
          camera_id?: string
          created_at?: string | null
          height?: number
          id?: string
          seat_id?: string
          shop_id?: string
          updated_at?: string | null
          width?: number
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "camera_seat_mappings_camera_id_fkey"
            columns: ["camera_id"]
            isOneToOne: false
            referencedRelation: "camera_devices_v2"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "camera_seat_mappings_seat_id_fkey"
            columns: ["seat_id"]
            isOneToOne: false
            referencedRelation: "seats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "camera_seat_mappings_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "camera_seat_mappings_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      capture_devices: {
        Row: {
          created_at: string | null
          device_name: string
          device_type: string | null
          id: string
          is_active: boolean | null
          store_id: string
        }
        Insert: {
          created_at?: string | null
          device_name: string
          device_type?: string | null
          id?: string
          is_active?: boolean | null
          store_id: string
        }
        Update: {
          created_at?: string | null
          device_name?: string
          device_type?: string | null
          id?: string
          is_active?: boolean | null
          store_id?: string
        }
        Relationships: []
      }
      captures: {
        Row: {
          captured_at: string
          created_at: string
          id: string
          image_path: string
          store_id: string
          upload_status: string
        }
        Insert: {
          captured_at: string
          created_at?: string
          id?: string
          image_path: string
          store_id: string
          upload_status?: string
        }
        Update: {
          captured_at?: string
          created_at?: string
          id?: string
          image_path?: string
          store_id?: string
          upload_status?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          shop_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          shop_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          shop_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "favorites_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      invite_codes: {
        Row: {
          code: string
          created_at: string | null
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          role_to_grant: string
          used_count: number
        }
        Insert: {
          code: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          role_to_grant?: string
          used_count?: number
        }
        Update: {
          code?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          role_to_grant?: string
          used_count?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          display_name: string | null
          email: string | null
          id: string
          invite_code_used: string | null
          role: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          display_name?: string | null
          email?: string | null
          id: string
          invite_code_used?: string | null
          role?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          display_name?: string | null
          email?: string | null
          id?: string
          invite_code_used?: string | null
          role?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      reservation_holds: {
        Row: {
          created_at: string | null
          end_time: string
          expires_at: string
          id: string
          reservation_date: string
          seat_id: string | null
          session_id: string | null
          shop_id: string | null
          start_time: string
        }
        Insert: {
          created_at?: string | null
          end_time: string
          expires_at: string
          id?: string
          reservation_date: string
          seat_id?: string | null
          session_id?: string | null
          shop_id?: string | null
          start_time: string
        }
        Update: {
          created_at?: string | null
          end_time?: string
          expires_at?: string
          id?: string
          reservation_date?: string
          seat_id?: string | null
          session_id?: string | null
          shop_id?: string | null
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservation_holds_seat_id_fkey"
            columns: ["seat_id"]
            isOneToOne: false
            referencedRelation: "seats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_holds_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "reservation_holds_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      reservations: {
        Row: {
          animal_icon: string
          created_at: string | null
          end_time: string
          id: string
          party_size: number
          passphrase: string
          reservation_date: string
          reservation_name: string | null
          seat_id: string | null
          shop_id: string | null
          source: string
          start_time: string
          status: string
          updated_at: string | null
        }
        Insert: {
          animal_icon: string
          created_at?: string | null
          end_time: string
          id?: string
          party_size?: number
          passphrase: string
          reservation_date: string
          reservation_name?: string | null
          seat_id?: string | null
          shop_id?: string | null
          source?: string
          start_time: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          animal_icon?: string
          created_at?: string | null
          end_time?: string
          id?: string
          party_size?: number
          passphrase?: string
          reservation_date?: string
          reservation_name?: string | null
          seat_id?: string | null
          shop_id?: string | null
          source?: string
          start_time?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reservations_seat_id_fkey"
            columns: ["seat_id"]
            isOneToOne: false
            referencedRelation: "seats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "reservations_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          comment: string
          created_at: string
          id: string
          photo_url: string | null
          rating: number
          reviewer_name: string
          shop_id: string
        }
        Insert: {
          comment?: string
          created_at?: string
          id?: string
          photo_url?: string | null
          rating?: number
          reviewer_name?: string
          shop_id: string
        }
        Update: {
          comment?: string
          created_at?: string
          id?: string
          photo_url?: string | null
          rating?: number
          reviewer_name?: string
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "reviews_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      screenshot_layout_regions: {
        Row: {
          camera_name: string
          created_at: string
          device_id: string | null
          height: number
          id: string
          is_active: boolean
          shop_id: string
          sort_order: number
          template_id: string
          updated_at: string
          width: number
          x: number
          y: number
        }
        Insert: {
          camera_name?: string
          created_at?: string
          device_id?: string | null
          height?: number
          id?: string
          is_active?: boolean
          shop_id: string
          sort_order?: number
          template_id: string
          updated_at?: string
          width?: number
          x?: number
          y?: number
        }
        Update: {
          camera_name?: string
          created_at?: string
          device_id?: string | null
          height?: number
          id?: string
          is_active?: boolean
          shop_id?: string
          sort_order?: number
          template_id?: string
          updated_at?: string
          width?: number
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "screenshot_layout_regions_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "screenshot_layout_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      screenshot_layout_templates: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          reference_height: number | null
          reference_image_path: string | null
          reference_image_url: string | null
          reference_width: number | null
          shop_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          reference_height?: number | null
          reference_image_path?: string | null
          reference_image_url?: string | null
          reference_width?: number | null
          shop_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          reference_height?: number | null
          reference_image_path?: string | null
          reference_image_url?: string | null
          reference_width?: number | null
          shop_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      seat_status: {
        Row: {
          blob_area: number | null
          blob_ratio: number | null
          camera_id: string | null
          changed_ratio: number | null
          confidence: number | null
          id: string
          is_occupied: boolean | null
          seat_id: string
          seat_key: string
          seat_label: string | null
          shop_id: string
          source: string
          status: string
          store_id: string
          updated_at: string
        }
        Insert: {
          blob_area?: number | null
          blob_ratio?: number | null
          camera_id?: string | null
          changed_ratio?: number | null
          confidence?: number | null
          id?: string
          is_occupied?: boolean | null
          seat_id: string
          seat_key: string
          seat_label?: string | null
          shop_id: string
          source?: string
          status: string
          store_id: string
          updated_at?: string
        }
        Update: {
          blob_area?: number | null
          blob_ratio?: number | null
          camera_id?: string | null
          changed_ratio?: number | null
          confidence?: number | null
          id?: string
          is_occupied?: boolean | null
          seat_id?: string
          seat_key?: string
          seat_label?: string | null
          shop_id?: string
          source?: string
          status?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seat_status_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "seat_status_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      seats: {
        Row: {
          ai_suggested_status: string | null
          capacity: number
          created_at: string | null
          current_status: string
          display_order: number | null
          height: number | null
          id: string
          is_active: boolean | null
          last_ai_update_at: string | null
          last_manual_update_at: string | null
          manual_lock_until: string | null
          seat_name: string
          seat_type: string
          shop_id: string | null
          status_source: string
          width: number | null
          x: number | null
          y: number | null
        }
        Insert: {
          ai_suggested_status?: string | null
          capacity?: number
          created_at?: string | null
          current_status?: string
          display_order?: number | null
          height?: number | null
          id?: string
          is_active?: boolean | null
          last_ai_update_at?: string | null
          last_manual_update_at?: string | null
          manual_lock_until?: string | null
          seat_name: string
          seat_type: string
          shop_id?: string | null
          status_source?: string
          width?: number | null
          x?: number | null
          y?: number | null
        }
        Update: {
          ai_suggested_status?: string | null
          capacity?: number
          created_at?: string | null
          current_status?: string
          display_order?: number | null
          height?: number | null
          id?: string
          is_active?: boolean | null
          last_ai_update_at?: string | null
          last_manual_update_at?: string | null
          manual_lock_until?: string | null
          seat_name?: string
          seat_type?: string
          shop_id?: string | null
          status_source?: string
          width?: number | null
          x?: number | null
          y?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "seats_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "seats_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_admins: {
        Row: {
          created_at: string | null
          email: string
          id: string
          password_hint: string | null
          shop_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          password_hint?: string | null
          shop_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          password_hint?: string | null
          shop_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_admins_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_admins_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_coupons: {
        Row: {
          created_at: string
          description: string | null
          discount_type: string
          discount_value: number
          id: string
          is_active: boolean
          is_auto: boolean
          max_uses: number
          shop_id: string
          title: string
          updated_at: string
          used_count: number
          valid_from: string
          valid_until: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean
          is_auto?: boolean
          max_uses?: number
          shop_id: string
          title: string
          updated_at?: string
          used_count?: number
          valid_from?: string
          valid_until?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean
          is_auto?: boolean
          max_uses?: number
          shop_id?: string
          title?: string
          updated_at?: string
          used_count?: number
          valid_from?: string
          valid_until?: string
        }
        Relationships: []
      }
      shop_edit_submissions: {
        Row: {
          appetizer_score: number | null
          atmosphere_score: number | null
          budget_max: number | null
          budget_min: number | null
          created_at: string | null
          dessert_score: number | null
          drink_score: number | null
          genre: string | null
          has_credit_card: boolean | null
          id: string
          main_score: number | null
          notes: string | null
          recommended_dishes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          seat_count: number | null
          selected_categories: string[] | null
          service_score: number | null
          shop_id: string
          spoken_languages: string[] | null
          status: string
          submitted_by: string
          total_satisfaction_score: number | null
        }
        Insert: {
          appetizer_score?: number | null
          atmosphere_score?: number | null
          budget_max?: number | null
          budget_min?: number | null
          created_at?: string | null
          dessert_score?: number | null
          drink_score?: number | null
          genre?: string | null
          has_credit_card?: boolean | null
          id?: string
          main_score?: number | null
          notes?: string | null
          recommended_dishes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          seat_count?: number | null
          selected_categories?: string[] | null
          service_score?: number | null
          shop_id: string
          spoken_languages?: string[] | null
          status?: string
          submitted_by: string
          total_satisfaction_score?: number | null
        }
        Update: {
          appetizer_score?: number | null
          atmosphere_score?: number | null
          budget_max?: number | null
          budget_min?: number | null
          created_at?: string | null
          dessert_score?: number | null
          drink_score?: number | null
          genre?: string | null
          has_credit_card?: boolean | null
          id?: string
          main_score?: number | null
          notes?: string | null
          recommended_dishes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          seat_count?: number | null
          selected_categories?: string[] | null
          service_score?: number | null
          shop_id?: string
          spoken_languages?: string[] | null
          status?: string
          submitted_by?: string
          total_satisfaction_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_edit_submissions_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_edit_submissions_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_photos: {
        Row: {
          created_at: string
          file_path: string
          id: string
          image_url: string
          shop_id: string
          uploader_name: string
        }
        Insert: {
          created_at?: string
          file_path: string
          id?: string
          image_url: string
          shop_id: string
          uploader_name?: string
        }
        Update: {
          created_at?: string
          file_path?: string
          id?: string
          image_url?: string
          shop_id?: string
          uploader_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_photos_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_photos_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_settings: {
        Row: {
          created_at: string | null
          id: string
          setting_key: string
          setting_value: string
          shop_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          setting_key: string
          setting_value: string
          shop_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          setting_key?: string
          setting_value?: string
          shop_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_settings_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_settings_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shops: {
        Row: {
          address: string | null
          area: string | null
          average_budget_max: number | null
          average_budget_min: number | null
          categories: string[] | null
          close_time: string | null
          created_at: string | null
          description: string | null
          genre: string | null
          google_maps_url: string | null
          google_place_id: string | null
          has_power_outlets: boolean | null
          has_private_room: boolean | null
          id: string
          image_url: string | null
          is_active: boolean | null
          is_couple_friendly: boolean | null
          is_family_friendly: boolean | null
          last_order_time: string | null
          name: string
          open_time: string | null
          phone: string | null
          price_display: string | null
          rating: number | null
          staff_count: number | null
          sub_area: string | null
          total_seats: number | null
          video_url: string | null
        }
        Insert: {
          address?: string | null
          area?: string | null
          average_budget_max?: number | null
          average_budget_min?: number | null
          categories?: string[] | null
          close_time?: string | null
          created_at?: string | null
          description?: string | null
          genre?: string | null
          google_maps_url?: string | null
          google_place_id?: string | null
          has_power_outlets?: boolean | null
          has_private_room?: boolean | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_couple_friendly?: boolean | null
          is_family_friendly?: boolean | null
          last_order_time?: string | null
          name: string
          open_time?: string | null
          phone?: string | null
          price_display?: string | null
          rating?: number | null
          staff_count?: number | null
          sub_area?: string | null
          total_seats?: number | null
          video_url?: string | null
        }
        Update: {
          address?: string | null
          area?: string | null
          average_budget_max?: number | null
          average_budget_min?: number | null
          categories?: string[] | null
          close_time?: string | null
          created_at?: string | null
          description?: string | null
          genre?: string | null
          google_maps_url?: string | null
          google_place_id?: string | null
          has_power_outlets?: boolean | null
          has_private_room?: boolean | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_couple_friendly?: boolean | null
          is_family_friendly?: boolean | null
          last_order_time?: string | null
          name?: string
          open_time?: string | null
          phone?: string | null
          price_display?: string | null
          rating?: number | null
          staff_count?: number | null
          sub_area?: string | null
          total_seats?: number | null
          video_url?: string | null
        }
        Relationships: []
      }
      yoyaku_seat_layouts: {
        Row: {
          capacity: number
          created_at: string
          display_order: number | null
          display_x: number | null
          display_y: number | null
          id: string
          is_active: boolean
          seat_key: string
          seat_name: string
          seat_type: string
          shop_id: string
        }
        Insert: {
          capacity?: number
          created_at?: string
          display_order?: number | null
          display_x?: number | null
          display_y?: number | null
          id?: string
          is_active?: boolean
          seat_key: string
          seat_name: string
          seat_type?: string
          shop_id: string
        }
        Update: {
          capacity?: number
          created_at?: string
          display_order?: number | null
          display_x?: number | null
          display_y?: number | null
          id?: string
          is_active?: boolean
          seat_key?: string
          seat_name?: string
          seat_type?: string
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "yoyaku_seat_layouts_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "kaz_room_live_status"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "yoyaku_seat_layouts_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      kaz_room_live_status: {
        Row: {
          area: string | null
          blob_area: number | null
          blob_ratio: number | null
          capacity: number | null
          changed_ratio: number | null
          confidence: number | null
          display_order: number | null
          display_x: number | null
          display_y: number | null
          is_stale: boolean | null
          layout_id: string | null
          seat_key: string | null
          seat_name: string | null
          seat_type: string | null
          shop_id: string | null
          shop_name: string | null
          status: string | null
          updated_at: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_admin_shop_id: { Args: { _user_id: string }; Returns: string }
      get_user_role: { Args: { _user_id: string }; Returns: string }
      update_seat_occupancy: {
        Args: {
          _capture_id: string
          _confidence: number
          _detected: boolean
          _seat_id: string
          _shop_id: string
        }
        Returns: undefined
      }
      upgrade_with_invite_code: {
        Args: { _code: string; _user_id: string }
        Returns: string
      }
      verify_editor_password: {
        Args: { _password: string; _shop_id: string }
        Returns: boolean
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
  public: {
    Enums: {},
  },
} as const
