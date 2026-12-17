import { getSupabaseClient } from '@/lib/supabase';
import { Debt, DebtInput, DebtStatus } from '@/types/expense';

interface DebtRow {
  id: string;
  user_id: string;
  debt_type: 'receivable' | 'payable';
  person_name: string;
  amount: number | string;
  date: string;
  due_date: string | null;
  note: string | null;
  status: 'pending' | 'settled';
  settled_at: string | null;
  created_at: string;
}

function mapRowToDebt(row: DebtRow): Debt {
  return {
    id: row.id,
    userId: row.user_id,
    debtType: row.debt_type,
    personName: row.person_name,
    amount: Number(row.amount),
    date: row.date,
    dueDate: row.due_date || '',
    note: row.note || '',
    status: row.status,
    settledAt: row.settled_at ? new Date(row.settled_at).getTime() : undefined,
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

export async function fetchUserDebts(): Promise<Debt[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('debts')
    .select('*')
    .order('status', { ascending: true }) // pending first
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as DebtRow[]).map(mapRowToDebt);
}

export async function createDebt(userId: string, input: DebtInput): Promise<Debt> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('debts')
    .insert({
      user_id: userId,
      debt_type: input.debtType,
      person_name: input.personName,
      amount: input.amount,
      date: input.date,
      due_date: input.dueDate ? input.dueDate : null,
      note: input.note || '',
      status: 'pending',
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRowToDebt(data as DebtRow);
}

export async function updateDebt(id: string, input: DebtInput): Promise<Debt> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('debts')
    .update({
      debt_type: input.debtType,
      person_name: input.personName,
      amount: input.amount,
      date: input.date,
      due_date: input.dueDate ? input.dueDate : null,
      note: input.note || '',
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRowToDebt(data as DebtRow);
}

export async function updateDebtStatus(id: string, status: DebtStatus): Promise<Debt> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('debts')
    .update({
      status,
      settled_at: status === 'settled' ? new Date().toISOString() : null,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRowToDebt(data as DebtRow);
}

export async function deleteDebtById(id: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase
    .from('debts')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}
