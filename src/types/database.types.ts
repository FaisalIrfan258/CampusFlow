export type Json =
  | boolean
  | number
  | string
  | null
  | Json[]
  | { [key: string]: Json | undefined };

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          email: string;
          full_name: string | null;
          id: string;
          university: string | null;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          email: string;
          full_name?: string | null;
          id: string;
          university?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          email?: string;
          full_name?: string | null;
          university?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          category: 'Academic' | 'Personal';
          completed_at: string | null;
          course: string | null;
          created_at: string;
          description: string | null;
          due_at: string | null;
          id: string;
          priority: 'high' | 'low' | 'medium';
          status: 'completed' | 'in_progress' | 'todo';
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          category?: 'Academic' | 'Personal';
          completed_at?: string | null;
          course?: string | null;
          created_at?: string;
          description?: string | null;
          due_at?: string | null;
          id?: string;
          priority?: 'high' | 'low' | 'medium';
          status?: 'completed' | 'in_progress' | 'todo';
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          category?: 'Academic' | 'Personal';
          completed_at?: string | null;
          course?: string | null;
          description?: string | null;
          due_at?: string | null;
          priority?: 'high' | 'low' | 'medium';
          status?: 'completed' | 'in_progress' | 'todo';
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      reminders: {
        Row: {
          created_at: string;
          id: string;
          is_sent: boolean;
          remind_at: string;
          task_id: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_sent?: boolean;
          remind_at: string;
          task_id?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          is_sent?: boolean;
          remind_at?: string;
          task_id?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
