'use client';

import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';

export function DesignPartnerForm() {
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const response = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.get('name'), email: form.get('email'), company: form.get('company'), role: form.get('role'),
        industry: form.get('industry'), paymentBlocker: form.get('payment-blocker'), website: form.get('website'),
        consent: form.get('contact-consent') === 'on',
      }),
    });
    const payload = await response.json().catch(() => ({})) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(payload.error || 'Your details could not be saved. Please try again.');
      return;
    }
    setSuccess(true);
  }

  if (success) return <div className="grid min-h-[520px] place-items-center rounded-[1.5rem] border border-[#173a31]/10 bg-white p-9 text-center shadow-[0_22px_70px_rgba(25,54,46,.08)]"><div><span className="mx-auto grid size-12 place-items-center rounded-full bg-[#e0f5e9] text-[#157654]"><CheckCircle2 className="size-6" /></span><h3 className="mt-5 text-2xl font-semibold tracking-[-.035em] text-[#102d26]">Thank you</h3><p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#667973]">Your details are saved. We will contact you about a short research conversation and prototype access.</p></div></div>;

  return <form onSubmit={submit} className="rounded-[1.5rem] border border-[#173a31]/10 bg-white p-6 shadow-[0_22px_70px_rgba(25,54,46,.08)] sm:p-9">
    <label className="sr-only">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <div className="grid gap-5 sm:grid-cols-2"><label className="form-label">Name<Input className="form-input" name="name" autoComplete="name" required placeholder="Your name" /></label><label className="form-label">Work email<Input className="form-input" type="email" name="email" autoComplete="email" required placeholder="you@company.com" /></label><label className="form-label">Company<Input className="form-input" name="company" autoComplete="organization" required placeholder="Company name" /></label><label className="form-label">Your role<Input className="form-input" name="role" required placeholder="CFO, Project Controller…" /></label><label className="form-label sm:col-span-2">Industry<NativeSelect className="mt-2 w-full" name="industry" required defaultValue=""><NativeSelectOption value="" disabled>Select your industry</NativeSelectOption><NativeSelectOption value="machinery-automation">Machinery & automation</NativeSelectOption><NativeSelectOption value="energy">Energy & renewables</NativeSelectOption><NativeSelectOption value="engineering-services">Engineering services</NativeSelectOption><NativeSelectOption value="enterprise-implementation">Enterprise implementation</NativeSelectOption><NativeSelectOption value="other">Other project-based business</NativeSelectOption></NativeSelect></label><label className="form-label sm:col-span-2">What usually blocks an invoice?<Textarea className="mt-2 min-h-28 bg-[#fbfaf6]" name="payment-blocker" placeholder="For example: missing acceptance signature, conflicting terms, delivery evidence…" /></label></div>
    <label className="mt-5 flex items-start gap-3 text-xs leading-5 text-[#667973]"><input className="mt-1 size-4 accent-[#167957]" type="checkbox" name="contact-consent" required />I agree that ClearMilestone may use these details to contact me about product research. My information will not be sold.</label>
    {error && <p role="alert" className="mt-4 text-xs text-[#a54431]">{error}</p>}
    <Button type="submit" disabled={busy} className="mt-6 h-12 w-full rounded-xl bg-[#153b31] text-sm text-white hover:bg-[#1c5544]">{busy ? <Loader2 className="size-4 animate-spin" /> : <>Join the design partner research <ArrowRight className="size-4" /></>}</Button><p className="mt-4 text-center text-[11px] text-[#8a9894]">Early-stage project · Not yet a commercial product</p>
  </form>;
}
