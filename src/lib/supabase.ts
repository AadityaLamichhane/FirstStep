import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          email: string;
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          phone?: string | null;
          updated_at?: string;
        };
      };
      clubs: {
        Row: {
          id: string;
          club_number: string;
          name: string;
          district: string;
          division: string;
          area: string;
          chartered_date: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          club_number: string;
          name: string;
          district: string;
          division: string;
          area: string;
          chartered_date?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          club_number?: string;
          name?: string;
          district?: string;
          division?: string;
          area?: string;
          chartered_date?: string | null;
        };
      };
      club_members: {
        Row: {
          id: string;
          club_id: string;
          user_id: string | null;
          name: string;
          email: string | null;
          phone: string | null;
          introduction: string | null;
          is_guest: boolean;
          joined_at: string;
        };
        Insert: {
          id?: string;
          club_id: string;
          user_id?: string | null;
          name: string;
          email?: string | null;
          phone?: string | null;
          introduction?: string | null;
          is_guest?: boolean;
          joined_at?: string;
        };
        Update: {
          name?: string;
          email?: string | null;
          phone?: string | null;
          introduction?: string | null;
        };
      };
      meetings: {
        Row: {
          id: string;
          club_id: string;
          meeting_number: number;
          theme: string;
          meeting_date: string;
          start_time: string;
          tmod_id: string | null;
          status: string;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          club_id: string;
          meeting_number: number;
          theme: string;
          meeting_date: string;
          start_time: string;
          tmod_id?: string | null;
          status?: string;
          created_by: string;
          created_at?: string;
        };
        Update: {
          meeting_number?: number;
          theme?: string;
          meeting_date?: string;
          start_time?: string;
          tmod_id?: string | null;
          status?: string;
        };
      };
      agenda_items: {
        Row: {
          id: string;
          meeting_id: string;
          sequence: number;
          role: string;
          assigned_to: string | null;
          allocated_time: number;
          actual_time: number | null;
          notes: string | null;
        };
        Insert: {
          id?: string;
          meeting_id: string;
          sequence: number;
          role: string;
          assigned_to?: string | null;
          allocated_time: number;
          actual_time?: number | null;
          notes?: string | null;
        };
        Update: {
          sequence?: number;
          role?: string;
          assigned_to?: string | null;
          allocated_time?: number;
          actual_time?: number | null;
          notes?: string | null;
        };
      };
    };
  };
};
