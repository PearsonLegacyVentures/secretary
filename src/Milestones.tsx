import { useMemo, useRef, useState } from 'react';
import { Cake, CalendarDays, LockKeyhole, Upload } from 'lucide-react';

type Milestone = { name: string; type: 'birthday' | 'anniversary'; month: number; day: number; source?: 'historical' };
const key = 'club1600:milestones:v1';
const months = Array.from({length:12}, (_, i) => new Intl.DateTimeFormat('en', {month:'long', timeZone:'UTC'}).format(Date.UTC(2000,i,1)));
const format = new Intl.DateTimeFormat('en', {month:'short', day:'numeric', timeZone:'UTC'});

function getEntries(raw: string): Milestone[] {
  const parsed = JSON.parse(raw);
  if (parsed?.version !== 1 || !Array.isArray(parsed.entries) || parsed.entries.length < 1 || parsed.entries.length > 2000) {
    throw new Error('Choose the Club 1600 Milestones import file.');
  }
  const seen = new Set<string>();
  return parsed.entries.flatMap((item: unknown) => {
    if (!item || typeof item !== 'object') throw new Error('The import contains an invalid milestone.');
    const { name, type, month, day, source } = item as Milestone;
    if (typeof name !== 'string' || !name.trim() || name.length > 120 || (type !== 'birthday' && type !== 'anniversary') ||
        !Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(day) || day < 1 ||
        day > new Date(Date.UTC(2000, month, 0)).getUTCDate()) throw new Error('The import contains an invalid name or date.');
    const normalizedName = name.trim();
    const id = JSON.stringify([normalizedName.toLowerCase(), type, month, day]);
    if (seen.has(id)) return [];
    seen.add(id);
    return [{ name: normalizedName, type, month, day, ...(source === 'historical' ? {source} : {}) }];
  });
}

function loadSaved() {
  try { const saved = localStorage.getItem(key); return saved ? getEntries(saved) : []; }
  catch { return []; }
}

function todayInNassau() {
  const pieces = new Intl.DateTimeFormat('en', { timeZone:'America/Nassau', year:'numeric', month:'numeric', day:'numeric' }).formatToParts();
  const value = (t: string) => Number(pieces.find((p) => p.type === t)?.value);
  const year = value('year'), month = value('month'), day = value('day');
  return { year, month, day, date: Date.UTC(year,month-1,day) };
}

function nextDate(entry: Milestone, today: ReturnType<typeof todayInNassau>) {
  const forYear = (year: number) => Date.UTC(year, entry.month - 1,
    Math.min(entry.day, new Date(Date.UTC(year,entry.month,0)).getUTCDate()));
  const thisYear = forYear(today.year);
  return thisYear >= today.date ? thisYear : forYear(today.year+1);
}

export default function Milestones() {
  const [entries, setEntries] = useState(loadSaved);
  const [remember, setRemember] = useState(() => entries.length > 0);
  const [mode, setMode] = useState('upcoming');
  const [type, setType] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  const today = todayInNassau();
  const display = useMemo(() => {
    const t = todayInNassau();
    return entries.map((entry) => ({...entry, next: nextDate(entry,t)}))
      .filter((e) => (!type || e.type===type) && e.name.toLowerCase().includes(query.trim().toLowerCase()) &&
        (mode==='all' || (mode==='upcoming' ? e.next < t.date + 30*86400000 : e.month===Number(mode))))
      .sort((a,b) => (mode==='upcoming' ? a.next-b.next : a.month-b.month||a.day-b.day) || a.name.localeCompare(b.name));
  }, [entries, mode, type, query, today.date]);

  const persist = (data: Milestone[], keep: boolean) => {
    try {
      if (keep && data.length) localStorage.setItem(key, JSON.stringify({version:1, entries:data}));
      else localStorage.removeItem(key);
      return true;
    } catch { return false; }
  };

  async function loadFile(file: File | undefined) {
    if (!file) return;
    setError(''); setStatus('');
    try {
      if (file.size > 500_000) throw new Error('This file is too large for a milestones import.');
      const imported = getEntries(await file.text());
      setEntries(imported);
      setStatus(`${imported.length} milestones loaded. ${remember ? 'Private copy saved in this browser.' : 'Visible until you leave this page.'}`);
      if (!persist(imported, remember)) setError('The file was loaded, but browser storage is unavailable.');
    } catch (e) {
      setError(e instanceof SyntaxError ? 'Choose the prepared Club 1600 Milestones JSON file, not the original workbook.' :
        e instanceof Error ? e.message : 'The file could not be read.');
    } finally { if (picker.current) picker.current.value = ''; }
  }

  return <>
    <div className="page-head"><div><span className="eyebrow">Club 1600 Secretary</span><h1>Member Milestones</h1>
      <p>Plan birthday and membership anniversary shout-outs.</p></div></div>
    <section className="card milestones-import" aria-labelledby="ms-private">
      <div className="milestones-title"><LockKeyhole size={21} aria-hidden="true"/><div><h2 id="ms-private">Private calendar</h2>
        <p>Open the prepared Club 1600 Milestones file. Names and dates stay in your browser and are never uploaded to this site.</p></div></div>
      <div className="milestones-controls">
        <button type="button" className="btn secondary" onClick={()=>picker.current?.click()}><Upload size={16} aria-hidden="true"/> {entries.length ? 'Replace import' : 'Open milestones file'}</button>
        <input type="file" hidden ref={picker} accept=".json,application/json" onChange={(e)=>{void loadFile(e.currentTarget.files?.[0]);}}/>
        <label className="milestones-check"><input type="checkbox" checked={remember} onChange={(e)=>{
          const keep=e.target.checked; setStatus(''); setError(''); if(persist(entries,keep))setRemember(keep);
          else setError('Browser storage is unavailable. Use the calendar without saving it.');
        }}/> Remember on this browser</label>
        {!!entries.length && <button type="button" className="btn secondary" onClick={()=>{ const removed=persist([],false); setEntries([]); setRemember(false); setStatus('Calendar cleared from this view.'); setError(removed?'':'Could not clear browser storage. Clear site data in browser settings.'); }}>Clear local calendar</button>}
      </div>
      <p className="milestones-note">Leave “Remember” off on shared devices. Dates come from the 2025–2026 workbook and an older membership listing. Verify historical entries before using them. This is not a current roster.</p>
      {status && <p className="milestones-note" role="status">{status}</p>}
      {error && <p className="milestones-error" role="alert">{error}</p>}
    </section>
    {!!entries.length && <section className="card milestones-register" aria-labelledby="ms-register">
      <div className="section-title"><div><h2 id="ms-register">Celebration calendar</h2><p>{entries.filter(e=>e.type==='birthday').length} birthdays · {entries.filter(e=>e.type==='anniversary').length} anniversaries</p></div></div>
      <div className="milestones-filters">
        <label>Date range<select value={mode} onChange={(e)=>setMode(e.target.value)}><option value="upcoming">Next 30 days</option><option value="all">All dates</option>{months.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select></label>
        <label>Milestone type<select value={type} onChange={(e)=>setType(e.target.value)}><option value="">All milestones</option><option value="birthday">Birthdays</option><option value="anniversary">Anniversaries</option></select></label>
        <label>Member name<input placeholder="Search names" value={query} onChange={(e)=>setQuery(e.target.value)}/></label>
      </div>
      <p className="milestones-note" role="status">{display.length} matching milestone{display.length===1?'':'s'}</p>
      {display.length>0 ? <ul className="milestones-list">{display.map(e=><li key={JSON.stringify([e.name,e.type,e.month,e.day])}>
        {e.type==='birthday'?<Cake size={18} aria-hidden="true"/>:<CalendarDays size={18} aria-hidden="true"/>}
        <div><strong>{e.name}</strong><small>{e.type==='birthday'?'Birthday':e.source==='historical'?'Anniversary':'Membership anniversary'}{e.source==='historical'?' · Historical, verify':''}</small></div>
        <time dateTime={new Date(mode==='upcoming'?e.next:Date.UTC(2000,e.month-1,e.day)).toISOString().slice(mode==='upcoming'?0:5,10)}>{format.format(mode==='upcoming'?e.next:Date.UTC(2000,e.month-1,e.day))}</time>
      </li>)}</ul> : <p className="empty">No milestones match those filters.</p>}
    </section>}
  </>;
}
