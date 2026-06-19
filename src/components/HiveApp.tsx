'use client';

// This component loads the HIVE prototype HTML inside an iframe.
// Real data flows in via postMessage from the API hooks below.
// The prototype's fetch calls are intercepted and routed to /api/*.

import { useEffect, useRef, useState } from 'react';
import { signOut } from 'next-auth/react';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  agencyId: string;
}

export default function HiveApp({ user }: { user: User }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);

  // Once the iframe signals ready, inject session + seed data from the real API
  useEffect(() => {
    async function injectData() {
      const [clientsRes, jobsRes, approvalsRes, leadsRes, invoicesRes, activityRes, messagesRes] = await Promise.all([
        fetch('/api/clients').then(r => r.json()),
        fetch('/api/jobs').then(r => r.json()),
        fetch('/api/approvals').then(r => r.json()),
        fetch('/api/leads').then(r => r.json()),
        fetch('/api/invoices').then(r => r.json()),
        fetch('/api/activity').then(r => r.json()),
        fetch('/api/messages').then(r => r.json()),
      ]);

      iframeRef.current?.contentWindow?.postMessage({
        type: 'HIVE_INIT',
        user,
        data: {
          clients:   clientsRes,
          jobs:      jobsRes,
          approvals: approvalsRes,
          leads:     leadsRes,
          invoices:  invoicesRes,
          activity:  activityRes,
          messages:  messagesRes,
        },
      }, '*');
    }

    // Listen for messages from the prototype iframe
    function handleMessage(e: MessageEvent) {
      if (e.data?.type === 'HIVE_READY') {
        setReady(true);
        injectData();
      }

      if (e.data?.type === 'HIVE_SIGN_OUT') {
        signOut({ callbackUrl: '/login' });
      }

      // Proxy API calls from iframe → real API
      if (e.data?.type === 'HIVE_API') {
        const { requestId, method, path, body } = e.data;
        fetch(path, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: body ? JSON.stringify(body) : undefined,
        })
          .then(r => r.json())
          .then(data => {
            iframeRef.current?.contentWindow?.postMessage({ type: 'HIVE_API_RESPONSE', requestId, data }, '*');
          })
          .catch(err => {
            iframeRef.current?.contentWindow?.postMessage({ type: 'HIVE_API_RESPONSE', requestId, error: String(err) }, '*');
          });
      }
    }

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [user]);

  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      {!ready && (
        <div style={{ position: 'absolute', inset: 0, background: '#1F4D4A', display: 'grid', placeItems: 'center', zIndex: 10 }}>
          <div style={{ textAlign: 'center', color: '#fff' }}>
            <div style={{ fontFamily: 'Sora, sans-serif', fontSize: 28, fontWeight: 800 }}>HIVE</div>
            <div style={{ fontSize: 13, opacity: .6, marginTop: 8 }}>Loading your workspace…</div>
          </div>
        </div>
      )}
      <iframe
        ref={iframeRef}
        src="/prototype"
        style={{ width: '100%', height: '100%', border: 'none' }}
        title="HIVE App"
      />
    </div>
  );
}
