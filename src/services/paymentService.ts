import { supabase, isSupabaseConfigured } from './supabaseClient';
import { supabaseStorage } from './supabaseStorage';
import { storageService } from './storage';

export interface PaymentRecord {
  id: string;
  userId?: string | null;
  userEmail: string;
  plan: 'pro' | 'business';
  amount: number;
  currency: string;
  paymentMethod: 'upi' | 'razorpay';
  transactionRef: string;
  status: 'completed' | 'pending';
  createdAt: string;
}

export const UPI_CONFIG = {
  vpa: '9345291430-db79@ibl',
  payeeName: 'Qrixo Studio',
};

class PaymentService {
  private readonly STORAGE_KEY = 'qrixo_payments_history_v1';

  /**
   * Generates the standard NPCI UPI payment URI with strict RFC-3986 encoding (no '+' signs)
   */
  getUpiUri(plan: 'pro' | 'business', amount?: number): string {
    const vpa = encodeURIComponent(UPI_CONFIG.vpa);
    const name = encodeURIComponent(UPI_CONFIG.payeeName);
    const note = encodeURIComponent(`Qrixo_${plan === 'pro' ? 'Pro' : 'Business'}`);
    
    if (typeof amount === 'number' && amount > 0) {
      return `upi://pay?pa=${vpa}&pn=${name}&am=${amount.toFixed(2)}&cu=INR&tn=${note}`;
    }
    return `upi://pay?pa=${vpa}&pn=${name}&cu=INR&tn=${note}`;
  }

  /**
   * Get all local payment records
   */
  getLocalPayments(): PaymentRecord[] {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw) as PaymentRecord[];
    } catch {
      return [];
    }
  }

  /**
   * Record a completed payment and upgrade user account
   */
  async recordPayment(data: {
    plan: 'pro' | 'business';
    amount: number;
    transactionRef: string;
    userEmail: string;
    userId?: string | null;
  }): Promise<PaymentRecord> {
    const newPayment: PaymentRecord = {
      id: 'pay_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
      userId: data.userId || null,
      userEmail: data.userEmail,
      plan: data.plan,
      amount: data.amount,
      currency: 'INR',
      paymentMethod: 'upi',
      transactionRef: data.transactionRef.trim(),
      status: 'completed',
      createdAt: new Date().toISOString(),
    };

    // 1. Save locally
    const current = this.getLocalPayments();
    current.unshift(newPayment);
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(current.slice(0, 50)));
    } catch (e) {
      console.warn('[PaymentService] Failed to cache payment locally:', e);
    }

    // 2. Update user plan in local storage and memory
    storageService.setUserPlan(data.plan);

    // 3. Save to Supabase Cloud if available
    if (isSupabaseConfigured() && supabase) {
      try {
        // Attempt insert into public.payments
        await supabase.from('payments').insert({
          user_id: data.userId || null,
          user_email: data.userEmail,
          plan: data.plan,
          amount: data.amount,
          currency: 'INR',
          payment_method: 'upi',
          transaction_ref: data.transactionRef.trim(),
          status: 'completed',
        });
      } catch (err) {
        console.warn('[PaymentService] Supabase payments table insert notice:', err);
      }

      // Update user plan metadata in Supabase Auth
      try {
        await supabaseStorage.updateUserPlan(data.plan);
      } catch (err) {
        console.warn('[PaymentService] Supabase user plan update notice:', err);
      }
    }

    return newPayment;
  }
}

export const paymentService = new PaymentService();
