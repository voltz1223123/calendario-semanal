'use client';

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface SupabaseTask {
  id: string;
  calendar_id: string;
  day_of_week: string;
  title: string;
  time_slot: string;
  description: string;
  created_at: string;
  updated_at: string;
}

// Task operations
export const taskService = {
  // Get all tasks for a calendar
  async getTasks(calendarId: string): Promise<SupabaseTask[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('calendar_id', calendarId)
      .order('time_slot', { ascending: true });
    
    if (error) {
      console.error('Error fetching tasks:', error);
      throw error;
    }
    
    return data || [];
  },

  // Create a new task
  async createTask(task: {
    calendar_id: string;
    day_of_week: string;
    title: string;
    time_slot: string;
    description: string;
  }): Promise<SupabaseTask> {
    const { data, error } = await supabase
      .from('tasks')
      .insert([{
        ...task,
        updated_at: new Date().toISOString()
      }])
      .select()
      .single();
    
    if (error) {
      console.error('Error creating task:', error);
      throw error;
    }
    
    return data;
  },

  // Update a task
  async updateTask(taskId: string, updates: {
    day_of_week?: string;
    title?: string;
    time_slot?: string;
    description?: string;
  }): Promise<SupabaseTask> {
    const { data, error } = await supabase
      .from('tasks')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', taskId)
      .select()
      .single();
    
    if (error) {
      console.error('Error updating task:', error);
      throw error;
    }
    
    return data;
  },

  // Delete a task
  async deleteTask(taskId: string): Promise<void> {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);
    
    if (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  },

  // Subscribe to real-time changes
  subscribeToTasks(calendarId: string, callback: (tasks: SupabaseTask[]) => void) {
    const channel = supabase
      .channel(`calendar-${calendarId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `calendar_id=eq.${calendarId}`
        },
        async () => {
          // Fetch updated tasks when any change occurs
          try {
            const tasks = await this.getTasks(calendarId);
            callback(tasks);
          } catch (error) {
            console.error('Error in real-time callback:', error);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
};