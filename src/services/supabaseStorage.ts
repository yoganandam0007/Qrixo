import { supabase, isSupabaseConfigured } from './supabaseClient';
import type { QRConfig } from '../types/qr';
import type { QRFolder } from '../types/storage';

export class SupabaseStorageService {
  /**
   * Check if Supabase connection is active and configured
   */
  isAvailable(): boolean {
    return isSupabaseConfigured() && supabase !== null;
  }

  /**
   * Fetch all QR codes from the Supabase cloud database
   */
  async fetchCloudItems(): Promise<QRConfig[]> {
    if (!this.isAvailable() || !supabase) return [];

    try {
      const { data, error } = await supabase
        .from('qr_codes')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) {
        console.warn('[Supabase] Failed to fetch qr_codes:', error.message);
        return [];
      }

      return (data || []).map((row) => ({
        id: row.id,
        title: row.title,
        type: row.type,
        data: row.data,
        style: row.style,
        folderId: row.folder_id || undefined,
        printLabels: row.print_labels || undefined,
        tags: row.tags || [],
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));
    } catch (err) {
      console.error('[Supabase] Network error fetching items:', err);
      return [];
    }
  }

  /**
   * Fetch all folders from the Supabase cloud database
   */
  async fetchCloudFolders(): Promise<QRFolder[]> {
    if (!this.isAvailable() || !supabase) return [];

    try {
      const { data, error } = await supabase
        .from('qr_folders')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        console.warn('[Supabase] Failed to fetch qr_folders:', error.message);
        return [];
      }

      return (data || []).map((row) => ({
        id: row.id,
        name: row.name,
        color: row.color,
        createdAt: row.created_at,
        updatedAt: row.updated_at || row.created_at,
      }));
    } catch (err) {
      console.error('[Supabase] Network error fetching folders:', err);
      return [];
    }
  }

  /**
   * Upsert a QR code to Supabase
   */
  async upsertCloudItem(config: QRConfig): Promise<boolean> {
    if (!this.isAvailable() || !supabase) return false;

    try {
      const { data: { user } } = await supabase.auth.getUser();

      const payload = {
        id: config.id,
        user_id: user?.id || null,
        title: config.title,
        type: config.type,
        data: config.data,
        style: config.style,
        folder_id: config.folderId || null,
        print_labels: config.printLabels || null,
        tags: config.tags || [],
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('qr_codes')
        .upsert(payload, { onConflict: 'id' });

      if (error) {
        console.warn('[Supabase] Error upserting qr_code:', error.message);
        return false;
      }
      return true;
    } catch (err) {
      console.error('[Supabase] Network error saving qr_code:', err);
      return false;
    }
  }

  /**
   * Delete a QR code from Supabase
   */
  async deleteCloudItem(id: string): Promise<boolean> {
    if (!this.isAvailable() || !supabase) return false;

    try {
      const { error } = await supabase
        .from('qr_codes')
        .delete()
        .eq('id', id);

      if (error) {
        console.warn('[Supabase] Error deleting qr_code:', error.message);
        return false;
      }
      return true;
    } catch (err) {
      console.error('[Supabase] Network error deleting qr_code:', err);
      return false;
    }
  }

  /**
   * Upsert a folder to Supabase
   */
  async upsertCloudFolder(folder: QRFolder): Promise<boolean> {
    if (!this.isAvailable() || !supabase) return false;

    try {
      const { data: { user } } = await supabase.auth.getUser();

      const { error } = await supabase
        .from('qr_folders')
        .upsert({
          id: folder.id,
          user_id: user?.id || null,
          name: folder.name,
          color: folder.color || '#1A73E8',
        }, { onConflict: 'id' });

      if (error) {
        console.warn('[Supabase] Error upserting qr_folder:', error.message);
        return false;
      }
      return true;
    } catch (err) {
      console.error('[Supabase] Network error saving qr_folder:', err);
      return false;
    }
  }

  /**
   * Delete a folder from Supabase
   */
  async deleteCloudFolder(folderId: string): Promise<boolean> {
    if (!this.isAvailable() || !supabase) return false;

    try {
      const { error } = await supabase
        .from('qr_folders')
        .delete()
        .eq('id', folderId);

      if (error) {
        console.warn('[Supabase] Error deleting qr_folder:', error.message);
        return false;
      }
      return true;
    } catch (err) {
      console.error('[Supabase] Network error deleting qr_folder:', err);
      return false;
    }
  }

  /**
   * Bulk sync all local items and folders up to Supabase Cloud
   */
  async syncAllLocalToCloud(
    items: QRConfig[],
    folders: QRFolder[]
  ): Promise<{ itemsSynced: number; foldersSynced: number }> {
    let foldersSynced = 0;
    let itemsSynced = 0;

    for (const f of folders) {
      const ok = await this.upsertCloudFolder(f);
      if (ok) foldersSynced++;
    }

    for (const item of items) {
      const ok = await this.upsertCloudItem(item);
      if (ok) itemsSynced++;
    }

    return { itemsSynced, foldersSynced };
  }

  // Auth wrappers
  async signIn(email: string, password: string) {
    if (!this.isAvailable() || !supabase) {
      throw new Error('Supabase client not configured');
    }
    return await supabase.auth.signInWithPassword({ email, password });
  }

  async signUp(email: string, password: string, name?: string) {
    if (!this.isAvailable() || !supabase) {
      throw new Error('Supabase client not configured');
    }
    return await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name || email.split('@')[0],
        },
      },
    });
  }

  async signOut() {
    if (!this.isAvailable() || !supabase) return;
    return await supabase.auth.signOut();
  }

  async getCurrentUser(): Promise<{
    id: string;
    email: string;
    name: string;
    plan: 'free' | 'pro' | 'business';
    totalLogins?: number;
    lastSignInAt?: string;
  } | null> {
    if (!this.isAvailable() || !supabase) return null;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      let plan: 'free' | 'pro' | 'business' = (user.user_metadata?.plan || 'free') as any;
      let totalLogins = 1;
      let lastSignInAt = user.last_sign_in_at || new Date().toISOString();
      let name = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';

      // Query database profiles table if available
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (profile) {
          if (profile.plan) plan = profile.plan;
          if (typeof profile.total_logins === 'number') totalLogins = profile.total_logins;
          if (profile.last_sign_in_at) lastSignInAt = profile.last_sign_in_at;
          if (profile.full_name) name = profile.full_name;
        }
      } catch (err) {
        console.warn('[Supabase] Profile table fetch notice:', err);
      }

      return {
        id: user.id,
        email: user.email || '',
        name,
        plan,
        totalLogins,
        lastSignInAt,
      };
    } catch {
      return null;
    }
  }

  /**
   * Record login event: updates last_sign_in_at and increments total_logins
   */
  async recordLogin(userId: string, email: string) {
    if (!this.isAvailable() || !supabase) return;
    try {
      const { data: existing } = await supabase
        .from('profiles')
        .select('total_logins')
        .eq('id', userId)
        .maybeSingle();

      const newCount = (existing?.total_logins || 0) + 1;
      await supabase.from('profiles').upsert(
        {
          id: userId,
          email,
          total_logins: newCount,
          last_sign_in_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
    } catch (err) {
      console.warn('[Supabase] Could not record login count in profiles:', err);
    }
  }

  async updateUserPlan(plan: 'free' | 'pro' | 'business') {
    if (!this.isAvailable() || !supabase) return false;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session || !session.user) {
        return false;
      }

      // 1. Update user metadata
      await supabase.auth.updateUser({
        data: { plan },
      });

      // 2. Update profiles table
      await supabase.from('profiles').upsert(
        {
          id: session.user.id,
          email: session.user.email || '',
          plan,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
      return true;
    } catch (err) {
      console.warn('[Supabase] Failed to update user plan:', err);
      return false;
    }
  }

  async resendConfirmation(email: string) {
    if (!this.isAvailable() || !supabase) return false;
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
      });
      return !error;
    } catch {
      return false;
    }
  }
}

export const supabaseStorage = new SupabaseStorageService();
