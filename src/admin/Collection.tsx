import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { collections, type Collection as CollectionConfig, type Field } from './collections';

type Row = Record<string, any>;

const NULLABLE_BLANK_AS_NULL = true;

function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

// Database value -> form value
function toForm(field: Field, value: any): string {
  if (value === null || value === undefined) return '';
  if (field.type === 'list') return Array.isArray(value) ? value.join(', ') : '';
  if (field.type === 'datetime' && typeof value === 'string') {
    // Show in the admin user's local time, formatted for <input type="datetime-local">.
    const d = new Date(value);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  return String(value);
}

// Form value -> database value
function fromForm(field: Field, raw: string): any {
  const value = raw.trim();
  if (field.type === 'list') {
    return value ? value.split(',').map((s) => s.trim()).filter(Boolean) : [];
  }
  if (field.type === 'number') {
    return value === '' ? 0 : Number(value);
  }
  if (field.type === 'datetime') {
    return value ? new Date(value).toISOString() : null;
  }
  if (value === '' && NULLABLE_BLANK_AS_NULL) return null;
  return value;
}

export default function Collection() {
  const { collection = '', id } = useParams();
  const cfg: CollectionConfig | undefined = collections[collection];

  if (!cfg) {
    return (
      <div>
        <h1>Unknown section</h1>
        <Link to="/admin">Back to dashboard</Link>
      </div>
    );
  }

  return id ? <Editor cfg={cfg} collection={collection} id={id} /> : <List cfg={cfg} collection={collection} />;
}

function List({ cfg, collection }: { cfg: CollectionConfig; collection: string }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  async function load() {
    const { data, error } = await supabase
      .from(cfg.table)
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500);
    if (error) setError(error.message);
    else setRows(data ?? []);
  }

  useEffect(() => {
    load();
  }, [cfg.table]);

  async function remove(row: Row) {
    if (!window.confirm(`Delete this ${cfg.singular}? This cannot be undone.`)) return;
    const { error } = await supabase.from(cfg.table).delete().eq('id', row.id);
    if (error) setError(error.message);
    else load();
  }

  const shown = (rows ?? []).filter((r) =>
    query.trim() === '' ? true : JSON.stringify(r).toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div>
      <div className="page-head">
        <h1>{cfg.label}</h1>
        {cfg.publishable ? <Link to={`/admin/${collection}/new`} className="btn btn-orange">New {cfg.singular}</Link> : null}
      </div>
      <input className="search" placeholder={`Search ${cfg.label.toLowerCase()}`} value={query} onChange={(e) => setQuery(e.target.value)} />
      {error ? <div className="error">{error}</div> : null}
      {!rows ? (
        <p className="muted">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="muted">Nothing here yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              {cfg.listKeys.map((k) => (
                <th key={k}>{cfg.fields.find((f) => f.key === k)?.label ?? k.replace(/_/g, ' ')}</th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.id}>
                {cfg.listKeys.map((k) => (
                  <td key={k}>{formatCell(k, row[k])}</td>
                ))}
                <td className="row-actions">
                  <Link to={`/admin/${collection}/${row.id}`}>Edit</Link>
                  <button className="link-button danger" onClick={() => remove(row)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function formatCell(key: string, value: any): string {
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value)) return value.join(', ');
  if (key.endsWith('_at') && typeof value === 'string') return new Date(value).toLocaleString('en-GB');
  if (key === 'closes_at' && typeof value === 'string') return new Date(value).toLocaleDateString('en-GB');
  if (key === 'status') return String(value);
  return String(value);
}

function Editor({ cfg, collection, id }: { cfg: CollectionConfig; collection: string; id: string }) {
  const navigate = useNavigate();
  const isNew = id === 'new';
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    if (isNew) {
      const initial: Record<string, string> = {};
      for (const f of cfg.fields) {
        if (f.key === 'status') initial[f.key] = 'draft';
        else if (f.key === 'sort_order') initial[f.key] = '0';
        else initial[f.key] = '';
      }
      setValues(initial);
      return;
    }
    (async () => {
      const { data, error } = await supabase.from(cfg.table).select('*').eq('id', id).maybeSingle();
      if (error) setError(error.message);
      else if (!data) setError('This item was not found.');
      else {
        const next: Record<string, string> = {};
        for (const f of cfg.fields) next[f.key] = toForm(f, data[f.key]);
        setValues(next);
      }
      setLoading(false);
    })();
  }, [cfg, id, isNew]);

  function set(key: string, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function onTitleChange(value: string) {
    set('title', value);
    if (cfg.hasSlug && !slugTouched) set('slug', slugify(value));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaved(null);

    // Build the payload from the form fields, skipping read-only ones.
    const payload: Row = {};
    for (const f of cfg.fields) {
      if (f.type === 'readonly') continue;
      payload[f.key] = fromForm(f, values[f.key] ?? '');
    }
    if (cfg.hasSlug && !payload.slug) payload.slug = slugify(String(payload.title ?? ''));

    for (const f of cfg.fields) {
      if (f.required && (payload[f.key] === null || payload[f.key] === '' || payload[f.key] === undefined)) {
        setError(`${f.label} is required.`);
        return;
      }
    }

    setSaving(true);
    const query = isNew
      ? supabase.from(cfg.table).insert(payload).select('id').single()
      : supabase.from(cfg.table).update({ ...payload, updated_at: new Date().toISOString() }).eq('id', id).select('id').single();
    const { data, error } = await query;
    setSaving(false);

    if (error) {
      setError(error.code === '23505' ? 'That URL slug is already used. Choose a different one.' : error.message);
      return;
    }
    if (isNew && data?.id) {
      navigate(`/admin/${collection}/${data.id}`, { replace: true });
    }
    setSaved(`${cfg.singular[0].toUpperCase()}${cfg.singular.slice(1)} saved.`);
  }

  if (loading) return <p className="muted">Loading…</p>;

  const readOnly = cfg.table === 'leads';

  return (
    <div>
      <div className="page-head">
        <h1>{isNew ? `New ${cfg.singular}` : `Edit ${cfg.singular}`}</h1>
        <Link to={`/admin/${collection}`} className="back">← Back to list</Link>
      </div>

      {error && !saving ? <div className="error">{error}</div> : null}
      {saved ? <div className="success">{saved}</div> : null}

      <form className="admin-form" onSubmit={onSubmit}>
        {cfg.fields.map((f) => (
          <FieldInput
            key={f.key}
            field={f}
            value={values[f.key] ?? ''}
            disabled={readOnly && f.type !== 'select'}
            onChange={(v) => {
              if (f.key === 'title') onTitleChange(v);
              else {
                if (f.key === 'slug') setSlugTouched(true);
                set(f.key, v);
              }
            }}
          />
        ))}

        {!readOnly ? (
          <div className="form-actions">
            <button type="submit" className="btn btn-orange" disabled={saving}>
              {saving ? 'Saving…' : isNew ? 'Create' : 'Save changes'}
            </button>
            {values.status === 'published' ? (
              <span className="muted">This is live as soon as it is saved, unless a future publish time is set.</span>
            ) : null}
          </div>
        ) : (
          <div className="form-actions">
            <button type="submit" className="btn btn-orange" disabled={saving}>
              {saving ? 'Saving…' : 'Save status'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

function FieldInput({
  field,
  value,
  onChange,
  disabled,
}: {
  field: Field;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const id = `f-${field.key}`;
  const label = (
    <label htmlFor={id}>
      {field.label}
      {field.required ? ' *' : ''}
    </label>
  );
  const hint = field.hint ? <small className="hint">{field.hint}</small> : null;

  if (field.type === 'readonly') {
    return (
      <div className="field">
        {label}
        <div className="readonly">{value || '—'}</div>
      </div>
    );
  }

  if (field.type === 'textarea') {
    return (
      <div className="field">
        {label}
        <textarea id={id} rows={field.key === 'body' || field.key === 'description' ? 12 : 4} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
        {hint}
      </div>
    );
  }

  if (field.type === 'select') {
    return (
      <div className="field">
        {label}
        <select id={id} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
          {field.options?.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        {hint}
      </div>
    );
  }

  const inputType =
    field.type === 'url' ? 'url' : field.type === 'date' ? 'date' : field.type === 'datetime' ? 'datetime-local' : field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : 'text';

  return (
    <div className="field">
      {label}
      <input id={id} type={inputType} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
      {hint}
    </div>
  );
}
