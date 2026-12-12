'use client';

import React from 'react';
import { Database } from 'lucide-react';

export const SupabaseSetupNotice: React.FC = () => {
  return (
    <div className="app-container">
      <div className="glass-card setup-card">
        <div className="section-header">
          <div className="section-title">
            <Database size={22} />
            <h3>Supabase Setup Required (സെറ്റപ്പ് ആവശ്യമാണ്)</h3>
          </div>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          നിങ്ങളുടെ Supabase പ്രൊജക്റ്റ് കണക്ട് ചെയ്യാൻ താഴെ പറയുന്ന വിവരങ്ങൾ{' '}
          <code>.env.local</code> ഫയലിൽ ചേർക്കുക:
        </p>

        <div className="setup-steps">
          <div>
            <strong>1. Supabase Project API Keys ചേർക്കുക (.env.local):</strong>
            <pre className="setup-code">{`NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key`}</pre>
          </div>
          <div>
            <strong>2. Supabase SQL Editor-ൽ ടേബിൾ ക്രിയേറ്റ് ചെയ്യുക:</strong>
            <p style={{ marginTop: '0.25rem' }}>
              പ്രൊജക്റ്റിലുള്ള <code>supabase/schema.sql</code> ഫയലിലെ SQL കോഡ് Supabase Dashboard → SQL Editor-ൽ റൺ ചെയ്യുക.
            </p>
          </div>
          <div>
            <strong>3. Dev Server Restart ചെയ്യുക:</strong>
            <pre className="setup-code">npm run dev</pre>
          </div>
        </div>
      </div>
    </div>
  );
};
