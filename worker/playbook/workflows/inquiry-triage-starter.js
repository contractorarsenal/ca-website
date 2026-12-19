/* Importable n8n workflow for Module 3: "Inquiry triage starter".
   Runs in n8n with no accounts, credentials or API keys. Three sample messages go
   through a rules-based stand-in for the AI Agent, then an If node routes each one
   to an owner approval draft or an owner handoff alert. Nothing is sent anywhere.
   Served as JSON by downloads.js. Tested with the n8n CLI (import + execute). */

const SAMPLES = `// Three test messages for a made-up company, Oak Street Painting.
// Later you'll replace this node with a Form Trigger.
return [
  { json: { name: 'Dana', phone: '', message: 'Can you paint my kitchen cabinets?' } },
  { json: { name: 'Luis', phone: '555-0142', message: 'Need the exterior of a 2-story house painted at 418 Alder Ave, about 2,000 sq ft, hoping for next month.' } },
  { json: { name: 'Ray', phone: '555-0199', message: 'Your crew left paint on my deck. Call me today.' } },
];`;

const STAND_IN = `// STAND-IN FOR THE AI AGENT. This is simple rules, not AI.
// It returns the same fields your AI Agent will return in the Module 3 lab:
// reply, missing and handoff. Swap it for an AI Agent node when you're ready.
const complaintWords = ['complain', 'refund', 'damage', 'damaged', 'left paint', 'angry', 'lawyer', 'call me today', 'unhappy'];

return $input.all().map((item) => {
  const { name, phone, message } = item.json;
  const text = String(message || '').toLowerCase();

  if (complaintWords.some((w) => text.includes(w))) {
    return { json: { name, message, reply: '', missing: '', handoff: 'yes' } };
  }

  const missing = [];
  if (!/\\d+\\s+\\w+\\s+(st|street|ave|avenue|rd|road|dr|drive|ln|lane|way|blvd|ct|court)\\b/.test(text)) missing.push('address');
  if (!/(sq\\s*ft|square feet|\\d+\\s*rooms?|story|stories)/.test(text)) missing.push('size of the job');
  if (!phone) missing.push('phone number');
  if (!/(next week|next month|this week|asap|by |in (january|february|march|april|may|june|july|august|september|october|november|december)|spring|summer|fall|winter)/.test(text)) missing.push('timing');

  const list = missing.length > 1 ? missing.slice(0, -1).join(', ') + ' and ' + missing[missing.length - 1] : missing[0];
  const ask = missing.length
    ? ' To get you an estimate, could you send your ' + list + '?'
    : ' We have what we need to schedule a free estimate. What day works best for you?';
  const reply = 'Hi ' + name + ', thanks for reaching out to Oak Street Painting!' + ask;

  return { json: { name, message, reply, missing: missing.join(', '), handoff: 'no' } };
});`;

export const INQUIRY_TRIAGE_WORKFLOW = {
  name: 'AI Agent Playbook: Inquiry triage starter',
  nodes: [
    {
      parameters: {
        content: '## Inquiry triage starter\nFrom **The AI Agent Playbook, Module 3**.\n\n**Runs with no accounts or API keys.** Click **Execute workflow**, then click each node to see its data.\n\nNothing is sent anywhere. The last two nodes only build the email you *would* send to the owner.\n\nThe orange node is a **rules-based stand-in**, not AI. In the lab you replace it with an AI Agent node.',
        height: 300,
        width: 360,
        color: 5,
      },
      id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e01',
      name: 'About this workflow',
      type: 'n8n-nodes-base.stickyNote',
      typeVersion: 1,
      position: [-380, -120],
    },
    {
      parameters: {},
      id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e02',
      name: 'Run test',
      type: 'n8n-nodes-base.manualTrigger',
      typeVersion: 1,
      position: [0, 200],
    },
    {
      parameters: { jsCode: SAMPLES },
      id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e03',
      name: 'Sample inquiries',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [220, 200],
    },
    {
      parameters: { jsCode: STAND_IN },
      id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e04',
      name: 'Draft reply (AI stand-in)',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [440, 200],
    },
    {
      parameters: {
        conditions: {
          options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
          conditions: [
            {
              id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e10',
              leftValue: '={{ $json.handoff }}',
              rightValue: 'yes',
              operator: { type: 'string', operation: 'equals' },
            },
          ],
          combinator: 'and',
        },
        options: {},
      },
      id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e05',
      name: 'Needs the owner?',
      type: 'n8n-nodes-base.if',
      typeVersion: 2.2,
      position: [660, 200],
    },
    {
      parameters: {
        assignments: {
          assignments: [
            { id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e11', name: 'path', value: 'handoff', type: 'string' },
            { id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e12', name: 'subject', value: '=Needs you: {{ $json.name }}', type: 'string' },
            { id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e13', name: 'body', value: '={{ $json.name }} wrote: "{{ $json.message }}"\n\nThe agent did not draft a reply. Please contact them yourself.', type: 'string' },
          ],
        },
        options: {},
      },
      id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e06',
      name: 'Owner handoff alert',
      type: 'n8n-nodes-base.set',
      typeVersion: 3.4,
      position: [900, 80],
    },
    {
      parameters: {
        assignments: {
          assignments: [
            { id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e14', name: 'path', value: 'approval', type: 'string' },
            { id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e15', name: 'subject', value: '=Draft reply for {{ $json.name }} (approve before sending)', type: 'string' },
            { id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e16', name: 'body', value: '=Missing: {{ $json.missing || \'nothing\' }}\n\nDraft:\n{{ $json.reply }}', type: 'string' },
          ],
        },
        options: {},
      },
      id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e07',
      name: 'Draft for owner approval',
      type: 'n8n-nodes-base.set',
      typeVersion: 3.4,
      position: [900, 320],
    },
    {
      parameters: {
        content: '### Next steps (Module 3 lab)\n1. Replace **Run test** and **Sample inquiries** with a **Form Trigger**.\n2. Replace **Draft reply (AI stand-in)** with an **AI Agent** node and your own model credential. Ask it to return JSON with `reply`, `missing` and `handoff`.\n3. After the last two nodes, add an email node that sends to **your own address** only.',
        height: 260,
        width: 420,
        color: 7,
      },
      id: '7d1e3c2a-1f0b-4a8e-9a51-0c6a1b7f2e08',
      name: 'Next steps',
      type: 'n8n-nodes-base.stickyNote',
      typeVersion: 1,
      position: [1140, 80],
    },
  ],
  connections: {
    'Run test': { main: [[{ node: 'Sample inquiries', type: 'main', index: 0 }]] },
    'Sample inquiries': { main: [[{ node: 'Draft reply (AI stand-in)', type: 'main', index: 0 }]] },
    'Draft reply (AI stand-in)': { main: [[{ node: 'Needs the owner?', type: 'main', index: 0 }]] },
    'Needs the owner?': {
      main: [
        [{ node: 'Owner handoff alert', type: 'main', index: 0 }],
        [{ node: 'Draft for owner approval', type: 'main', index: 0 }],
      ],
    },
  },
  pinData: {},
  settings: { executionOrder: 'v1' },
  meta: { templateCredsSetupCompleted: true },
};
