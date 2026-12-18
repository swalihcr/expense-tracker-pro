import { getSupabaseClient } from '@/lib/supabase';
import { SavingsEntry, SavingsInput } from '@/types/expense';

interface SavingsRow {
  id: string;
  user_id: string;
  title: string;
  amount: number | string;
  received_month: string;
  note: string | null;
  created_at: string;
}

function mapRowToSavings(row: SavingsRow): SavingsEntry {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    amount: Number(row.amount),
    receivedMonth: row.received_month,
    note: row.note || '',
    createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
  };
}

function requireClient() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

export async function fetchUserSavings(): Promise<SavingsEntry[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('savings')
    .select('*')
    .order('received_month', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as SavingsRow[]).map(mapRowToSavings);
}

export async function createSavings(userId: string, input: SavingsInput): Promise<SavingsEntry> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('savings')
    .insert({
      user_id: userId,
      title: input.title,
      amount: input.amount,
      received_month: input.receivedMonth,
      note: input.note || '',
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRowToSavings(data as SavingsRow);
}

export async function updateSavings(id: string, input: SavingsInput): Promise<SavingsEntry> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('savings')
    .update({
      title: input.title,
      amount: input.amount,
      received_month: input.receivedMonth,
      note: input.note || '',
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRowToSavings(data as SavingsRow);
}

export async function deleteSavingsById(id: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase
    .from('savings')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}
