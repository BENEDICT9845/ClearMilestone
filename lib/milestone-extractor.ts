export type ExtractedMilestone = {
  title: string;
  amount: string;
  dueDate: string;
  sourceQuote: string;
  requirements: string[];
};

const milestoneWords = [
  'payment', 'milestone', 'invoice', 'acceptance', 'factory acceptance', 'fat',
  'site acceptance', 'sat', 'delivery', 'shipment', 'commissioning', 'signing',
  'advance', 'warranty', 'retention', 'completion',
];

export function extractMilestones(text: string): ExtractedMilestone[] {
  const normalized = text.replace(/\r/g, '\n').replace(/[ \t]+/g, ' ').trim();
  const chunks = normalized
    .split(/\n+|(?<=[.!?;])\s+(?=[A-Z0-9])/)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length >= 20 && chunk.length <= 900);

  const candidates = chunks.filter((chunk) => {
    const lower = chunk.toLowerCase();
    const mentionsMilestone = milestoneWords.some((word) => lower.includes(word));
    const mentionsValue = /(?:€|eur|usd|gbp|\$|£)\s?[\d,.]+|\b\d{1,3}(?:[.,]\d+)?\s?%/.test(lower);
    return mentionsMilestone && mentionsValue;
  });

  const unique = Array.from(new Set(candidates.map((item) => item.slice(0, 700))));
  const extracted = unique.slice(0, 8).map((sourceQuote, index) => {
    const lower = sourceQuote.toLowerCase();
    return {
      title: inferTitle(lower, index),
      amount: inferAmount(sourceQuote),
      dueDate: inferDate(sourceQuote),
      sourceQuote,
      requirements: inferRequirements(lower),
    };
  });

  if (extracted.length > 0) return extracted;

  return [
    {
      title: 'Milestone requiring human review',
      amount: '',
      dueDate: '',
      sourceQuote: normalized.slice(0, 700),
      requirements: ['Confirm the contractual payment trigger', 'Confirm the evidence required before invoicing'],
    },
  ];
}

function inferTitle(lower: string, index: number): string {
  if (/factory acceptance|\bfat\b/.test(lower)) return 'Factory acceptance';
  if (/site acceptance|\bsat\b/.test(lower)) return 'Site acceptance';
  if (/commission/.test(lower)) return 'Commissioning';
  if (/shipment|ship release/.test(lower)) return 'Shipment release';
  if (/delivery|proof of delivery/.test(lower)) return 'Delivery';
  if (/signing|signature|advance|down payment/.test(lower)) return 'Contract signing / advance';
  if (/warranty|retention/.test(lower)) return 'Warranty / retention release';
  if (/completion/.test(lower)) return 'Project completion';
  return `Payment milestone ${index + 1}`;
}

function inferAmount(value: string): string {
  return value.match(/(?:€|EUR|USD|GBP|\$|£)\s?[\d,.]+(?:\s?(?:million|m|k))?|\b\d{1,3}(?:[.,]\d+)?\s?%/i)?.[0] ?? '';
}

function inferDate(value: string): string {
  return value.match(/\b(?:\d{1,2}[./-]){2}\d{2,4}\b|\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2},?\s+\d{4}\b/i)?.[0] ?? '';
}

function inferRequirements(lower: string): string[] {
  const requirements: string[] = [];
  if (/factory acceptance|\bfat\b/.test(lower)) requirements.push('Signed factory acceptance protocol', 'Approved test results');
  if (/site acceptance|\bsat\b/.test(lower)) requirements.push('Signed site acceptance protocol');
  if (/delivery|shipment/.test(lower)) requirements.push('Proof of delivery or shipping release');
  if (/commission/.test(lower)) requirements.push('Commissioning completion record');
  if (/signing|signature|advance|down payment/.test(lower)) requirements.push('Executed contract or purchase order');
  if (/warranty/.test(lower)) requirements.push('Warranty expiry confirmation');
  if (/retention/.test(lower)) requirements.push('Retention release approval');
  if (/invoice format|portal|procurement system/.test(lower)) requirements.push('Customer-compliant invoice submission details');
  if (/certificate/.test(lower)) requirements.push('Required certificate');
  if (/approval/.test(lower) && !requirements.some((item) => item.toLowerCase().includes('approval'))) requirements.push('Customer approval');
  if (requirements.length === 0) requirements.push('Evidence confirming the payment trigger');
  return Array.from(new Set(requirements));
}
