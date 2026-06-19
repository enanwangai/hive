// Serves the HIVE prototype HTML with the real-data bridge script injected.
// The bridge intercepts the prototype's data bootstrap and replaces dummy
// constants with live records from the API.

import { readFileSync } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// We inject this script BEFORE the prototype's first babel block so it can
// intercept window assignments and swap in live data when HIVE_INIT arrives.
const BRIDGE_SCRIPT = `
<script>
(function() {
  // Store live data when HIVE_INIT arrives
  window.__HIVE_LIVE__ = null;

  window.addEventListener('message', function(e) {
    if (e.data && e.data.type === 'HIVE_INIT') {
      window.__HIVE_LIVE__ = e.data;
      window.__HIVE_USER__ = e.data.user;
      // Patch window data arrays with real records
      var d = e.data.data;
      if (d.clients   && d.clients.length)   { window.CLIENTS   = patchClients(d.clients); }
      if (d.jobs      && d.jobs.length)       { window.JOBS      = patchJobs(d.jobs); }
      if (d.approvals && d.approvals.length)  { window.APPROVALS = patchApprovals(d.approvals); }
      if (d.leads     && d.leads.length)      { window.WHATSAPP_LEADS = patchLeads(d.leads); }
      if (d.messages  && d.messages.length)   { window.__MESSAGES = d.messages; }
      // Notify prototype React app to refresh
      if (window.__HIVE_REFRESH__) window.__HIVE_REFRESH__();
    }
  });

  // Tell parent we're ready
  window.parent.postMessage({ type: 'HIVE_READY' }, '*');

  // Proxy API calls to parent window
  window.hiveApi = function(method, path, body) {
    return new Promise(function(resolve, reject) {
      var requestId = 'req_' + Math.random().toString(36).slice(2);
      function handler(e) {
        if (e.data && e.data.type === 'HIVE_API_RESPONSE' && e.data.requestId === requestId) {
          window.removeEventListener('message', handler);
          if (e.data.error) reject(new Error(e.data.error));
          else resolve(e.data.data);
        }
      }
      window.addEventListener('message', handler);
      window.parent.postMessage({ type: 'HIVE_API', requestId: requestId, method: method, path: path, body: body }, '*');
    });
  };

  function patchClients(rows) {
    return rows.map(function(c) {
      return {
        id: c.id, name: c.name, industry: c.industry || 'Business',
        plan: c.plan || 'grow', health: c.health || 80, status: c.status || 'Active',
        am: c.amName || 'AM', tone: c.tone || 'teal',
        last: c.lastActivity || 'Recently',
      };
    });
  }

  function patchJobs(rows) {
    return rows.map(function(j) {
      return {
        id: j.id, client: j.clientName || 'Client', desc: j.title,
        col: j.col, score: j.score, platform: j.platform, format: j.format,
        due: j.dueDate, aiGen: j.aiGenerated,
      };
    });
  }

  function patchApprovals(rows) {
    return rows.map(function(a) {
      return {
        id: a.id, platform: a.platform || 'instagram', label: a.jobTitle || 'Post',
        score: a.score || 78, scheduled: a.scheduledFor || 'This week',
        caption: a.jobTitle || 'Post awaiting approval', status: a.status,
      };
    });
  }

  function patchLeads(rows) {
    return rows.map(function(l) {
      return {
        id: l.id, name: l.name, biz: l.bizName || l.name,
        score: l.score || 70,
        stage: { new:'New', contacted:'Contacted', audit_sent:'Audit sent', proposal_sent:'Proposal sent', won:'Won', lost:'Lost' }[l.stage] || 'New',
        am: l.amName || 'AM', last: l.lastActivity || 'Recently',
      };
    });
  }
})();
</script>
`;

export async function GET() {
  const htmlPath = path.join(process.cwd(), 'public', 'prototype.html');
  let html = readFileSync(htmlPath, 'utf8');

  // Inject bridge script right after <body>
  html = html.replace('<body>', '<body>' + BRIDGE_SCRIPT);

  return new NextResponse(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
