/* Recommended tools and referral links for The AI Agent Playbook. One place to edit.

   - site:          the tool's official website (not a referral link).
   - affiliateUrl:  leave '' until the real referral URL is approved. When it is set, the
                    portal links there instead, marks the link "Affiliate link" and adds
                    rel="sponsored". Never paste a guessed or made-up referral URL.
   - placeholder:   true for a slot whose provider has not been chosen yet. It shows
                    "Provider to be added" and no link. */

export const AFFILIATE_DISCLOSURE =
  'Some links in this course are or may become affiliate links. If you sign up through one, Contractor Arsenal may earn a commission at no extra cost to you. We only list tools that are used in the lessons, and you can use any provider you like.';

export const TOOL_GROUPS = [
  {
    title: 'Automation platforms',
    tools: [
      { id: 'n8n', name: 'n8n', use: 'Build and run the workflows in Modules 3 to 5. Cloud or self-hosted.', site: 'https://n8n.io', affiliateUrl: '' },
      { id: 'make', name: 'Make', use: 'A visual automation platform, if a client already uses it.', site: 'https://www.make.com', affiliateUrl: '' },
      { id: 'zapier', name: 'Zapier', use: 'Simple app-to-app automations for teams that already pay for it.', site: 'https://zapier.com', affiliateUrl: '' },
    ],
  },
  {
    title: 'AI model providers',
    tools: [
      { id: 'anthropic', name: 'Anthropic (Claude)', use: 'Claude models through the API or the Claude apps.', site: 'https://www.anthropic.com', affiliateUrl: '' },
      { id: 'openai', name: 'OpenAI', use: 'GPT models through the OpenAI API platform.', site: 'https://platform.openai.com', affiliateUrl: '' },
      { id: 'google-ai', name: 'Google AI (Gemini)', use: 'Gemini models through the Gemini API.', site: 'https://ai.google.dev', affiliateUrl: '' },
    ],
  },
  {
    title: 'Hosting',
    tools: [
      { id: 'hosting-n8n', name: 'Server for self-hosted n8n', use: 'A small cloud server to run your own n8n.', site: '', affiliateUrl: '', placeholder: true },
      { id: 'hosting-sites', name: 'Website hosting', use: 'Where client websites and demo pages live.', site: '', affiliateUrl: '', placeholder: true },
    ],
  },
  {
    title: 'Other tools',
    tools: [
      { id: 'other-1', name: 'More tools coming', use: 'Additional tools will be added as the course grows.', site: '', affiliateUrl: '', placeholder: true },
    ],
  },
];

/* Short inline mentions inside lessons use the same entries, looked up by id. */
export function toolById(id) {
  for (const g of TOOL_GROUPS) for (const t of g.tools) if (t.id === id) return t;
  return null;
}
