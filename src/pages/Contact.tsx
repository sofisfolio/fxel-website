import { useState, type FormEvent } from 'react';
import { submitLead } from '../lib/content';

export default function Contact() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget; // capture before any await; the event target is gone afterwards
    const form = new FormData(formEl);
    const get = (k: string) => String(form.get(k) ?? '').trim();

    // Honeypot: real visitors leave this blank.
    if (get('website')) return;

    setStatus('sending');
    try {
      await submitLead({
        name: get('name'),
        email: get('email'),
        company: get('company') || undefined,
        service: get('service') || undefined,
        message: get('message') || undefined,
      });
      setStatus('sent');
      formEl.reset();
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Please try again.');
    }
  }

  return (
    <section className="section">
      <div className="container narrow">
        <h1>Contact us</h1>
        <p className="lead">Tell us about your requirement and our advisory team will get back to you.</p>

        {status === 'sent' ? (
          <div className="success">Thanks, we have your details and will be in touch shortly.</div>
        ) : (
          <form className="form" onSubmit={onSubmit}>
            <label>Name<input name="name" required /></label>
            <label>Work email<input name="email" type="email" required /></label>
            <label>Company<input name="company" /></label>
            <label>
              Service of interest
              <select name="service" defaultValue="">
                <option value="">Select one</option>
                <option>Working capital and trade finance</option>
                <option>Capital expenditure finance</option>
                <option>Acquisition finance</option>
                <option>Syndicated loan facilities</option>
                <option>Islamic finance</option>
                <option>Equity fundraising</option>
                <option>Mergers, acquisitions and divestitures</option>
                <option>Private equity and growth capital</option>
                <option>Other</option>
              </select>
            </label>
            <label>Message<textarea name="message" rows={5} /></label>
            <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <button type="submit" className="btn btn-orange" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send enquiry'}
            </button>
            {status === 'error' ? <div className="error">Could not send: {message}</div> : null}
          </form>
        )}
      </div>
    </section>
  );
}
