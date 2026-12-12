import { getSupabaseClient } from '@/lib/supabase';
import { Transaction, TransactionInput } from '@/types/expense';

interface TransactionRow {
  id: string;
  user_id: string;
  type: 'expense' | 'income';
  title: string;
  amount: number | string;
  category: string;
  date: string;
  note: string | null;
  created_at: string;
}

function mapRowToTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    title: row.title,
    amount: Number(row.amount),
    category: row.category,
    date: row.date,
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

export async function fetchUserTransactions(): Promise<Transaction[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as TransactionRow[]).map(mapRowToTransaction);
}

export async function createTransaction(
  userId: string,
  input: TransactionInput
): Promise<Transaction> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: userId,
      type: input.type,
      title: input.title,
      amount: input.amount,
      category: input.category,
      date: input.date,
      note: input.note || '',
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRowToTransaction(data as TransactionRow);
}

export async function createManyTransactions(
  userId: string,
  inputs: TransactionInput[]
): Promise<Transaction[]> {
  const supabase = requireClient();
  const payload = inputs.map((input) => ({
    user_id: userId,
    type: input.type,
    title: input.title,
    amount: input.amount,
    category: input.category,
    date: input.date,
    note: input.note || '',
  }));

  const { data, error } = await supabase
    .from('transactions')
    .insert(payload)
    .select();

  if (error) {
    throw new Error(error.message);
  }

  return (data as TransactionRow[]).map(mapRowToTransaction);
}

export async function updateTransaction(
  id: string,
  input: TransactionInput
): Promise<Transaction> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('transactions')
    .update({
      type: input.type,
      title: input.title,
      amount: input.amount,
      category: input.category,
      date: input.date,
      note: input.note || '',
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRowToTransaction(data as TransactionRow);
}

export async function deleteTransactionById(id: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteAllUserTransactions(userId: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('user_id', userId);

  if (error) {
    throw new Error(error.message);
  }
}
