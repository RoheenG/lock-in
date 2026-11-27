export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      age_blocked_emails: {
        Row: {
          created_at: string;
          email_sha256: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email_sha256: string;
        };
        Update: {
          created_at?: string;
          email_sha256?: string;
        };
        Relationships: [];
      };
      app_config: {
        Row: {
          key: string;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          value: NonNullable<Json>;
        };
        Update: {
          key?: string;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
      banned_terms: {
        Row: {
          term: string;
          whole_word: boolean;
        };
        ComputedFields: never;
        Insert: {
          term: string;
          whole_word?: boolean;
        };
        Update: {
          term?: string;
          whole_word?: boolean;
        };
        Relationships: [];
      };
      blocks: {
        Row: {
          blocked_id: string;
          blocker_id: string;
          created_at: string;
        };
        ComputedFields: never;
        Insert: {
          blocked_id: string;
          blocker_id: string;
          created_at?: string;
        };
        Update: {
          blocked_id?: string;
          blocker_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'blocks_blocked_id_fkey';
            columns: ['blocked_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'blocks_blocker_id_fkey';
            columns: ['blocker_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      buildings: {
        Row: {
          floors: string[];
          id: string;
          latitude: number;
          longitude: number;
          map_label: string | null;
          name: string;
          name_fr: string | null;
          needs_verification: boolean;
          school_id: string;
          short_name: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          floors: string[];
          id?: string;
          latitude: number;
          longitude: number;
          map_label?: string | null;
          name: string;
          name_fr?: string | null;
          needs_verification?: boolean;
          school_id: string;
          short_name: string;
          sort_order?: number;
        };
        Update: {
          floors?: string[];
          id?: string;
          latitude?: number;
          longitude?: number;
          map_label?: string | null;
          name?: string;
          name_fr?: string | null;
          needs_verification?: boolean;
          school_id?: string;
          short_name?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'buildings_school_id_fkey';
            columns: ['school_id'];
            isOneToOne: false;
            referencedRelation: 'schools';
            referencedColumns: ['id'];
          },
        ];
      };
      courses: {
        Row: {
          code: string;
          created_at: string;
          display_code: string;
          id: string;
          school_id: string;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          created_at?: string;
          display_code: string;
          id?: string;
          school_id: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          display_code?: string;
          id?: string;
          school_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'courses_school_id_fkey';
            columns: ['school_id'];
            isOneToOne: false;
            referencedRelation: 'schools';
            referencedColumns: ['id'];
          },
        ];
      };
      friendships: {
        Row: {
          addressee_id: string;
          created_at: string;
          id: string;
          requester_id: string;
          responded_at: string | null;
          status: Database['public']['Enums']['friendship_status'];
        };
        ComputedFields: never;
        Insert: {
          addressee_id: string;
          created_at?: string;
          id?: string;
          requester_id: string;
          responded_at?: string | null;
          status?: Database['public']['Enums']['friendship_status'];
        };
        Update: {
          addressee_id?: string;
          created_at?: string;
          id?: string;
          requester_id?: string;
          responded_at?: string | null;
          status?: Database['public']['Enums']['friendship_status'];
        };
        Relationships: [
          {
            foreignKeyName: 'friendships_addressee_id_fkey';
            columns: ['addressee_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'friendships_requester_id_fkey';
            columns: ['requester_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      lock_in_sessions: {
        Row: {
          building_id: string;
          course_id: string | null;
          ended_at: string | null;
          expires_at: string;
          floor: string;
          id: string;
          note_type: Database['public']['Enums']['session_note_type'] | null;
          planned_minutes: number | null;
          started_at: string;
          user_id: string;
          visibility: Database['public']['Enums']['session_visibility'];
        };
        ComputedFields: never;
        Insert: {
          building_id: string;
          course_id?: string | null;
          ended_at?: string | null;
          expires_at: string;
          floor: string;
          id?: string;
          note_type?: Database['public']['Enums']['session_note_type'] | null;
          planned_minutes?: number | null;
          started_at?: string;
          user_id: string;
          visibility?: Database['public']['Enums']['session_visibility'];
        };
        Update: {
          building_id?: string;
          course_id?: string | null;
          ended_at?: string | null;
          expires_at?: string;
          floor?: string;
          id?: string;
          note_type?: Database['public']['Enums']['session_note_type'] | null;
          planned_minutes?: number | null;
          started_at?: string;
          user_id?: string;
          visibility?: Database['public']['Enums']['session_visibility'];
        };
        Relationships: [
          {
            foreignKeyName: 'lock_in_sessions_building_id_fkey';
            columns: ['building_id'];
            isOneToOne: false;
            referencedRelation: 'buildings';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lock_in_sessions_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lock_in_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      notification_settings: {
        Row: {
          friend_requests: boolean;
          invites: boolean;
          join_requests: boolean;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          friend_requests?: boolean;
          invites?: boolean;
          join_requests?: boolean;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          friend_requests?: boolean;
          invites?: boolean;
          join_requests?: boolean;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'notification_settings_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      plus_entitlements: {
        Row: {
          environment: string | null;
          expires_at: string | null;
          is_trial: boolean;
          last_event_at: string;
          product_id: string | null;
          store: string | null;
          updated_at: string;
          user_id: string;
          will_renew: boolean;
        };
        ComputedFields: never;
        Insert: {
          environment?: string | null;
          expires_at?: string | null;
          is_trial?: boolean;
          last_event_at?: string;
          product_id?: string | null;
          store?: string | null;
          updated_at?: string;
          user_id: string;
          will_renew?: boolean;
        };
        Update: {
          environment?: string | null;
          expires_at?: string | null;
          is_trial?: boolean;
          last_event_at?: string;
          product_id?: string | null;
          store?: string | null;
          updated_at?: string;
          user_id?: string;
          will_renew?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'plus_entitlements_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      plus_events: {
        Row: {
          id: string;
          outcome: string;
          received_at: string;
          type: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          id: string;
          outcome: string;
          received_at?: string;
          type: string;
          user_id?: string | null;
        };
        Update: {
          id?: string;
          outcome?: string;
          received_at?: string;
          type?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'plus_events_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      privacy_settings: {
        Row: {
          classes_visible_to: Database['public']['Enums']['classes_visibility'];
          friend_requests_from: Database['public']['Enums']['friend_request_policy'];
          ghost_mode: boolean;
          photo_visible_to_friends: boolean;
          show_in_search: boolean;
          stats_visible_to_friends: boolean;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          classes_visible_to?: Database['public']['Enums']['classes_visibility'];
          friend_requests_from?: Database['public']['Enums']['friend_request_policy'];
          ghost_mode?: boolean;
          photo_visible_to_friends?: boolean;
          show_in_search?: boolean;
          stats_visible_to_friends?: boolean;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          classes_visible_to?: Database['public']['Enums']['classes_visibility'];
          friend_requests_from?: Database['public']['Enums']['friend_request_policy'];
          ghost_mode?: boolean;
          photo_visible_to_friends?: boolean;
          show_in_search?: boolean;
          stats_visible_to_friends?: boolean;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'privacy_settings_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      profile_icons: {
        Row: {
          created_at: string;
          id: string;
          pack: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id: string;
          pack?: string;
          sort_order: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          pack?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      profile_photos: {
        Row: {
          path: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          path: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          path?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'profile_photos_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      profile_private: {
        Row: {
          accepted_terms_at: string;
          created_at: string;
          date_of_birth: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          accepted_terms_at: string;
          created_at?: string;
          date_of_birth: string;
          user_id: string;
        };
        Update: {
          accepted_terms_at?: string;
          created_at?: string;
          date_of_birth?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'profile_private_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          age_blocked_at: string | null;
          created_at: string;
          display_name: string | null;
          icon: string | null;
          id: string;
          is_suspended: boolean;
          onboarded_at: string | null;
          program: string | null;
          school_id: string;
          updated_at: string;
          verified_at: string | null;
          year: number | null;
        };
        ComputedFields: never;
        Insert: {
          age_blocked_at?: string | null;
          created_at?: string;
          display_name?: string | null;
          icon?: string | null;
          id: string;
          is_suspended?: boolean;
          onboarded_at?: string | null;
          program?: string | null;
          school_id: string;
          updated_at?: string;
          verified_at?: string | null;
          year?: number | null;
        };
        Update: {
          age_blocked_at?: string | null;
          created_at?: string;
          display_name?: string | null;
          icon?: string | null;
          id?: string;
          is_suspended?: boolean;
          onboarded_at?: string | null;
          program?: string | null;
          school_id?: string;
          updated_at?: string;
          verified_at?: string | null;
          year?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'profiles_icon_fkey';
            columns: ['icon'];
            isOneToOne: false;
            referencedRelation: 'profile_icons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'profiles_school_id_fkey';
            columns: ['school_id'];
            isOneToOne: false;
            referencedRelation: 'schools';
            referencedColumns: ['id'];
          },
        ];
      };
      push_cooldowns: {
        Row: {
          kind: string;
          receiver_id: string;
          sender_id: string;
          sent_at: string;
        };
        ComputedFields: never;
        Insert: {
          kind: string;
          receiver_id: string;
          sender_id: string;
          sent_at?: string;
        };
        Update: {
          kind?: string;
          receiver_id?: string;
          sender_id?: string;
          sent_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'push_cooldowns_receiver_id_fkey';
            columns: ['receiver_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'push_cooldowns_sender_id_fkey';
            columns: ['sender_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      push_tokens: {
        Row: {
          locale: string;
          platform: string;
          token: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          locale?: string;
          platform: string;
          token: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          locale?: string;
          platform?: string;
          token?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'push_tokens_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      reports: {
        Row: {
          created_at: string;
          details: string | null;
          id: string;
          reason: Database['public']['Enums']['report_reason'];
          reported_id: string;
          reporter_id: string | null;
          reviewed_at: string | null;
          reviewer_notes: string | null;
          session_id: string | null;
          status: Database['public']['Enums']['report_status'];
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          details?: string | null;
          id?: string;
          reason: Database['public']['Enums']['report_reason'];
          reported_id: string;
          reporter_id?: string | null;
          reviewed_at?: string | null;
          reviewer_notes?: string | null;
          session_id?: string | null;
          status?: Database['public']['Enums']['report_status'];
        };
        Update: {
          created_at?: string;
          details?: string | null;
          id?: string;
          reason?: Database['public']['Enums']['report_reason'];
          reported_id?: string;
          reporter_id?: string | null;
          reviewed_at?: string | null;
          reviewer_notes?: string | null;
          session_id?: string | null;
          status?: Database['public']['Enums']['report_status'];
        };
        Relationships: [
          {
            foreignKeyName: 'reports_reported_id_fkey';
            columns: ['reported_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'reports_reporter_id_fkey';
            columns: ['reporter_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'reports_session_id_fkey';
            columns: ['session_id'];
            isOneToOne: false;
            referencedRelation: 'campus_activity';
            referencedColumns: ['session_id'];
          },
          {
            foreignKeyName: 'reports_session_id_fkey';
            columns: ['session_id'];
            isOneToOne: false;
            referencedRelation: 'lock_in_sessions';
            referencedColumns: ['id'];
          },
        ];
      };
      school_email_domains: {
        Row: {
          domain: string;
          school_id: string;
        };
        ComputedFields: never;
        Insert: {
          domain: string;
          school_id: string;
        };
        Update: {
          domain?: string;
          school_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'school_email_domains_school_id_fkey';
            columns: ['school_id'];
            isOneToOne: false;
            referencedRelation: 'schools';
            referencedColumns: ['id'];
          },
        ];
      };
      schools: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          slug: string;
          timezone: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          slug: string;
          timezone?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          slug?: string;
          timezone?: string;
        };
        Relationships: [];
      };
      session_invites: {
        Row: {
          created_at: string;
          expires_at: string;
          from_user: string;
          id: string;
          kind: Database['public']['Enums']['invite_kind'];
          responded_at: string | null;
          session_id: string | null;
          status: Database['public']['Enums']['invite_status'];
          to_user: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          expires_at?: string;
          from_user: string;
          id?: string;
          kind: Database['public']['Enums']['invite_kind'];
          responded_at?: string | null;
          session_id?: string | null;
          status?: Database['public']['Enums']['invite_status'];
          to_user: string;
        };
        Update: {
          created_at?: string;
          expires_at?: string;
          from_user?: string;
          id?: string;
          kind?: Database['public']['Enums']['invite_kind'];
          responded_at?: string | null;
          session_id?: string | null;
          status?: Database['public']['Enums']['invite_status'];
          to_user?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'session_invites_from_user_fkey';
            columns: ['from_user'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'session_invites_session_id_fkey';
            columns: ['session_id'];
            isOneToOne: false;
            referencedRelation: 'campus_activity';
            referencedColumns: ['session_id'];
          },
          {
            foreignKeyName: 'session_invites_session_id_fkey';
            columns: ['session_id'];
            isOneToOne: false;
            referencedRelation: 'lock_in_sessions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'session_invites_to_user_fkey';
            columns: ['to_user'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      user_courses: {
        Row: {
          course_id: string;
          created_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          course_id: string;
          created_at?: string;
          user_id: string;
        };
        Update: {
          course_id?: string;
          created_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'user_courses_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'user_courses_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      week_freezes: {
        Row: {
          created_at: string;
          user_id: string;
          week_start: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          user_id: string;
          week_start: string;
        };
        Update: {
          created_at?: string;
          user_id?: string;
          week_start?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'week_freezes_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      weekly_goals: {
        Row: {
          created_at: string;
          minutes: number | null;
          user_id: string;
          week_start: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          minutes?: number | null;
          user_id: string;
          week_start: string;
        };
        Update: {
          created_at?: string;
          minutes?: number | null;
          user_id?: string;
          week_start?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'weekly_goals_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      campus_activity: {
        Row: {
          building_id: string;
          course_display_code: string | null;
          course_id: string | null;
          display_name: string | null;
          expires_at: string;
          floor: string;
          icon: string | null;
          note_type: Database['public']['Enums']['session_note_type'] | null;
          photo_path: string | null;
          session_id: string;
          started_at: string;
          user_id: string;
          visibility: Database['public']['Enums']['session_visibility'];
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'lock_in_sessions_building_id_fkey';
            columns: ['building_id'];
            isOneToOne: false;
            referencedRelation: 'buildings';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lock_in_sessions_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lock_in_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'profiles_icon_fkey';
            columns: ['icon'];
            isOneToOne: false;
            referencedRelation: 'profile_icons';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Functions: {
      accepts_friend_requests: { Args: { p_uid: string }; Returns: boolean };
      add_my_course: {
        Args: { p_code: string };
        Returns: {
          code: string;
          created_at: string;
          display_code: string;
          id: string;
          school_id: string;
        };
        SetofOptions: {
          from: '*';
          to: 'courses';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      apply_plus_event: { Args: { p_event: Json }; Returns: string };
      are_friends: { Args: { a: string; b: string }; Returns: boolean };
      can_see_classes: { Args: { owner: string; viewer: string }; Returns: boolean };
      can_see_photo: { Args: { owner: string; viewer: string }; Returns: boolean };
      can_see_session: { Args: { p_session_id: string; p_viewer: string }; Returns: boolean };
      can_see_stats: { Args: { owner: string; viewer: string }; Returns: boolean };
      can_see_user: { Args: { target: string; viewer: string }; Returns: boolean };
      cancel_invite: { Args: { p_invite_id: string }; Returns: undefined };
      claim_push_slot: { Args: { p_kind: string; p_receiver: string; p_sender: string }; Returns: boolean };
      close_expired_lock_ins: { Args: Record<PropertyKey, never>; Returns: undefined };
      complete_onboarding: { Args: Record<PropertyKey, never>; Returns: undefined };
      current_school_id: { Args: Record<PropertyKey, never>; Returns: string };
      current_week_start: { Args: { p_uid: string }; Returns: string };
      email_sha256: { Args: { p_email: string }; Returns: string };
      end_lock_in: {
        Args: Record<PropertyKey, never>;
        Returns: {
          building_id: string;
          course_id: string | null;
          ended_at: string | null;
          expires_at: string;
          floor: string;
          id: string;
          note_type: Database['public']['Enums']['session_note_type'] | null;
          planned_minutes: number | null;
          started_at: string;
          user_id: string;
          visibility: Database['public']['Enums']['session_visibility'];
        };
        SetofOptions: {
          from: '*';
          to: 'lock_in_sessions';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      freeze_last_week: { Args: Record<PropertyKey, never>; Returns: string };
      friendship_state: { Args: { p_other: string; p_viewer: string }; Returns: string };
      get_blocked_users: {
        Args: Record<PropertyKey, never>;
        Returns: {
          blocked_at: string;
          display_name: string;
          icon: string;
          user_id: string;
        }[];
      };
      get_friend_requests: {
        Args: Record<PropertyKey, never>;
        Returns: {
          direction: string;
          display_name: string;
          icon: string;
          program: string;
          request_id: string;
          sent_at: string;
          user_id: string;
          year: number;
        }[];
      };
      get_mutual_courses: {
        Args: { p_user_id: string };
        Returns: {
          course_id: string;
          display_code: string;
        }[];
      };
      get_mutual_friends: {
        Args: { p_user_id: string };
        Returns: {
          display_name: string;
          icon: string;
          photo_path: string;
          user_id: string;
        }[];
      };
      get_my_deep_stats: { Args: Record<PropertyKey, never>; Returns: Json };
      get_my_friends: {
        Args: Record<PropertyKey, never>;
        Returns: {
          display_name: string;
          friends_since: string;
          icon: string;
          photo_path: string;
          program: string;
          user_id: string;
          year: number;
        }[];
      };
      get_my_invites: {
        Args: Record<PropertyKey, never>;
        Returns: {
          building_id: string;
          building_name: string;
          building_name_fr: string;
          created_at: string;
          direction: string;
          expires_at: string;
          floor: string;
          invite_id: string;
          kind: Database['public']['Enums']['invite_kind'];
          other_display_name: string;
          other_icon: string;
          other_photo_path: string;
          other_user_id: string;
          session_id: string;
          status: Database['public']['Enums']['invite_status'];
        }[];
      };
      get_my_plus: {
        Args: Record<PropertyKey, never>;
        Returns: {
          expires_at: string;
          is_plus: boolean;
          is_trial: boolean;
          store: string;
          will_renew: boolean;
        }[];
      };
      get_my_stats: {
        Args: Record<PropertyKey, never>;
        Returns: {
          current_streak_weeks: number;
          last_7_days_minutes: number[];
          longest_streak_weeks: number;
          member_since: string;
          sessions_count: number;
          today: string;
          total_minutes: number;
          week_minutes: number;
        }[];
      };
      get_my_week_goal: { Args: Record<PropertyKey, never>; Returns: Json };
      get_user_profile: {
        Args: { p_user_id: string };
        Returns: {
          display_name: string;
          friendship: string;
          icon: string;
          incoming_request_id: string;
          photo_path: string;
          program: string;
          user_id: string;
          verified: boolean;
          year: number;
        }[];
      };
      get_user_stats: {
        Args: { p_user_id: string };
        Returns: {
          current_streak_weeks: number;
          last_7_days_minutes: number[];
          longest_streak_weeks: number;
          member_since: string;
          sessions_count: number;
          today: string;
          total_minutes: number;
          week_minutes: number;
        }[];
      };
      goal_for_week: { Args: { p_uid: string; p_week: string }; Returns: number };
      has_plus: { Args: { p_uid: string }; Returns: boolean };
      is_active_user: { Args: { uid: string }; Returns: boolean };
      is_blocked_either_way: { Args: { a: string; b: string }; Returns: boolean };
      is_enrolled: { Args: { course: string; uid: string }; Returns: boolean };
      is_ghost: { Args: { p_uid: string }; Returns: boolean };
      minutes_in_week: { Args: { p_uid: string; p_week: string }; Returns: number };
      name_text_allowed: { Args: { p_text: string }; Returns: boolean };
      photo_owner: { Args: { p_name: string }; Returns: string };
      plus_event_user: { Args: { p_id: string }; Returns: string };
      push_messages: {
        Args: { p_body_en: string; p_body_fr: string; p_data: Json; p_kind: string; p_user: string };
        Returns: Json;
      };
      register_push_token: { Args: { p_locale?: string; p_platform: string; p_token: string }; Returns: undefined };
      remove_friend: { Args: { p_user_id: string }; Returns: undefined };
      request_to_join: {
        Args: { p_session_id: string };
        Returns: {
          created_at: string;
          expires_at: string;
          from_user: string;
          id: string;
          kind: Database['public']['Enums']['invite_kind'];
          responded_at: string | null;
          session_id: string | null;
          status: Database['public']['Enums']['invite_status'];
          to_user: string;
        };
        SetofOptions: {
          from: '*';
          to: 'session_invites';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      respond_friend_request: {
        Args: { p_accept: boolean; p_request_id: string };
        Returns: {
          addressee_id: string;
          created_at: string;
          id: string;
          requester_id: string;
          responded_at: string | null;
          status: Database['public']['Enums']['friendship_status'];
        };
        SetofOptions: {
          from: '*';
          to: 'friendships';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      respond_invite: {
        Args: { p_accept: boolean; p_invite_id: string };
        Returns: {
          created_at: string;
          expires_at: string;
          from_user: string;
          id: string;
          kind: Database['public']['Enums']['invite_kind'];
          responded_at: string | null;
          session_id: string | null;
          status: Database['public']['Enums']['invite_status'];
          to_user: string;
        };
        SetofOptions: {
          from: '*';
          to: 'session_invites';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      school_for_email: { Args: { p_email: string }; Returns: string };
      school_tz: { Args: { p_uid: string }; Returns: string };
      search_people: {
        Args: { p_query: string };
        Returns: {
          display_name: string;
          friendship: string;
          icon: string;
          photo_path: string;
          program: string;
          user_id: string;
          year: number;
        }[];
      };
      send_friend_request: {
        Args: { p_user_id: string };
        Returns: {
          addressee_id: string;
          created_at: string;
          id: string;
          requester_id: string;
          responded_at: string | null;
          status: Database['public']['Enums']['friendship_status'];
        };
        SetofOptions: {
          from: '*';
          to: 'friendships';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      send_invite: {
        Args: { p_session_id?: string; p_to_user: string };
        Returns: {
          created_at: string;
          expires_at: string;
          from_user: string;
          id: string;
          kind: Database['public']['Enums']['invite_kind'];
          responded_at: string | null;
          session_id: string | null;
          status: Database['public']['Enums']['invite_status'];
          to_user: string;
        };
        SetofOptions: {
          from: '*';
          to: 'session_invites';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      send_push: {
        Args: { p_body_en: string; p_body_fr: string; p_data: Json; p_kind: string; p_user: string };
        Returns: undefined;
      };
      set_weekly_goal: { Args: { p_minutes: number }; Returns: string };
      shares_photo_with_friends: { Args: { p_uid: string }; Returns: boolean };
      shows_in_search: { Args: { p_uid: string }; Returns: boolean };
      start_lock_in: {
        Args: {
          p_building_id: string;
          p_course_id?: string;
          p_floor: string;
          p_note_type?: Database['public']['Enums']['session_note_type'];
          p_planned_minutes: number;
          p_visibility: Database['public']['Enums']['session_visibility'];
        };
        Returns: {
          building_id: string;
          course_id: string | null;
          ended_at: string | null;
          expires_at: string;
          floor: string;
          id: string;
          note_type: Database['public']['Enums']['session_note_type'] | null;
          planned_minutes: number | null;
          started_at: string;
          user_id: string;
          visibility: Database['public']['Enums']['session_visibility'];
        };
        SetofOptions: {
          from: '*';
          to: 'lock_in_sessions';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      submit_date_of_birth: { Args: { p_accept_terms: boolean; p_date_of_birth: string }; Returns: string };
      submit_report: {
        Args: {
          p_details?: string;
          p_reason: Database['public']['Enums']['report_reason'];
          p_reported_id: string;
          p_session_id?: string;
        };
        Returns: string;
      };
      unregister_push_token: { Args: { p_token: string }; Returns: undefined };
      visible_photo_path: { Args: { p_owner: string }; Returns: string };
      week_counts: { Args: { p_uid: string; p_week: string }; Returns: boolean };
      week_freezes_per_month: { Args: Record<PropertyKey, never>; Returns: number };
      weekly_streak: {
        Args: { p_uid: string };
        Returns: {
          current_weeks: number;
          longest_weeks: number;
        }[];
      };
    };
    Enums: {
      classes_visibility: 'everyone' | 'friends';
      friend_request_policy: 'everyone' | 'nobody';
      friendship_status: 'pending' | 'accepted' | 'declined';
      invite_kind: 'invite' | 'join_request';
      invite_status: 'pending' | 'accepted' | 'declined' | 'cancelled' | 'expired';
      report_reason:
        | 'harassment'
        | 'spam'
        | 'inappropriate_avatar_or_photo'
        | 'fake_account'
        | 'underage'
        | 'safety_concern'
        | 'other';
      report_status: 'open' | 'reviewing' | 'actioned' | 'dismissed';
      session_note_type: 'silent' | 'together';
      session_visibility: 'private' | 'friends' | 'classmates';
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
    keyof (DefaultSchema['Tables'] & DefaultSchema['Views']) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      classes_visibility: ['everyone', 'friends'],
      friend_request_policy: ['everyone', 'nobody'],
      friendship_status: ['pending', 'accepted', 'declined'],
      invite_kind: ['invite', 'join_request'],
      invite_status: ['pending', 'accepted', 'declined', 'cancelled', 'expired'],
      report_reason: [
        'harassment',
        'spam',
        'inappropriate_avatar_or_photo',
        'fake_account',
        'underage',
        'safety_concern',
        'other',
      ],
      report_status: ['open', 'reviewing', 'actioned', 'dismissed'],
      session_note_type: ['silent', 'together'],
      session_visibility: ['private', 'friends', 'classmates'],
    },
  },
} as const;
