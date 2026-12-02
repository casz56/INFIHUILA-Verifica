(function (root) {
  'use strict';
  const categories = ['colombia', 'exterior', 'profesional', 'nacional'];
  const capabilities = ['degree_validation','certificate_validation','academic_request','university_portal','institution_register','holder_access','professional_registry','disciplinary_record','convalidation'];
  const text = (v, max = 500) => typeof v === 'string' ? v.trim().slice(0, max) : '';
  const normalize = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const escapeHTML = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function safeURL(v) {
    try { const u = new URL(v); return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password ? u.href : ''; } catch { return ''; }
  }
  function localDate(date = new Date()) { return new Intl.DateTimeFormat('en-CA', { timeZone:'America/Bogota', year:'numeric', month:'2-digit', day:'2-digit' }).format(date); }
  function validDay(value) { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const d=new Date(value+'T12:00:00Z'); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0,10)===value; }
  function timestamp(value) { if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.test(value) || !validDay(value.slice(0,10))) throw new Error('El respaldo contiene una fecha de actualización inválida.'); const n=Date.parse(value); if (!Number.isFinite(n) || n>Date.now()+300000) throw new Error('La fecha de actualización es inválida o futura.'); return new Date(n).toISOString(); }
  function id(prefix) { return prefix + '-' + (root.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2,10)); }
  function filterSources(sources, filter = {}, favorites = []) {
    const terms = normalize(filter.search).split(/\s+/).filter(Boolean);
    return sources.filter(s => {
      const haystack = normalize([s.name,s.country,s.type,s.description,s.coverage,...(s.aliases || [])].join(' '));
      return (!filter.category || filter.category === 'all' || (filter.category === 'favorites' ? favorites.includes(s.id) : s.category === filter.category)) &&
        (!filter.country || s.country === filter.country) && (!filter.capability || s.capability === filter.capability) && terms.every(t => haystack.includes(t));
    });
  }
  function status(c) {
    if (c.authenticity === 'inconsistent' || c.fit === 'does_not_meet' || c.license === 'observation') return 'observation';
    if (c.authenticity === 'confirmed' && c.fit === 'meets' && ['not_applicable','verified'].includes(c.license) && ['not_applicable','verified','exception_documented'].includes(c.convalidation) && c.evidence && c.reviewer && c.reviewedOn && c.requirement && c.country && c.institution) return 'complete';
    if (c.evidence || c.authenticity !== 'pending' || c.fit !== 'pending' || ['verified','observation'].includes(c.license) || ['verified','exception_documented'].includes(c.convalidation) || c.convalidationReason) return 'progress';
    return 'pending';
  }
  function validateSource(input, custom = false) {
    const s = {id:text(input.id,100),name:text(input.name,200),country:text(input.country,80),category:input.category,type:text(input.type,100),capability:input.capability,url:safeURL(input.url),sourceUrl:safeURL(input.sourceUrl || input.url),description:text(input.description,1500),coverage:text(input.coverage,1500),access:text(input.access,300),reviewedAt:text(input.reviewedAt,10),custom:!!custom};
    if (!s.id || !s.name || !s.country || !categories.includes(s.category) || !capabilities.includes(s.capability) || !s.url || !s.sourceUrl) throw new Error('El enlace contiene campos inválidos o una dirección no admitida.');
    if (!validDay(s.reviewedAt) || s.reviewedAt > localDate()) throw new Error('La fecha de revisión del enlace es inválida o futura.');
    for (const k of ['steps','requirements','aliases']) s[k] = Array.isArray(input[k]) ? input[k].filter(v=>typeof v==='string').slice(0,20).map(v=>text(v,800)) : [];
    return s;
  }
  function validateCase(input) {
    const c = {};
    const lengths = {id:100,code:60,personName:180,documentId:50,linkType:50,reference:150,institution:200,country:80,qualification:220,requirement:2000,sourceId:100,sourceName:200,sourceUrl:1500,authenticity:30,fit:30,license:30,convalidation:40,convalidationReason:1500,evidence:3000,evidenceUrl:1500,notes:4000,reviewer:180,reviewedOn:10,createdAt:40,updatedAt:40};
    for (const [key,len] of Object.entries(lengths)) c[key] = text(input[key],len);
    if (!c.id || !c.personName || !c.qualification || !c.reviewer) throw new Error('Completa nombre, título o tarjeta y responsable de la revisión.');
    if (!['Empleado público','Contratista','Aspirante','Otro'].includes(c.linkType)) throw new Error('Selecciona el tipo de vinculación.');
    if (!['pending','confirmed','inconsistent'].includes(c.authenticity) || !['pending','meets','does_not_meet'].includes(c.fit) || !['not_applicable','pending','verified','observation'].includes(c.license) || !['not_applicable','pending','verified','exception_documented'].includes(c.convalidation)) throw new Error('Los estados de la revisión no son válidos.');
    if (!validDay(c.reviewedOn) || c.reviewedOn > localDate()) throw new Error('Indica una fecha de revisión real, no posterior a hoy.');
    c.createdAt=timestamp(c.createdAt);c.updatedAt=timestamp(c.updatedAt);
    if (c.updatedAt<c.createdAt) throw new Error('La fecha de actualización no puede ser anterior a la creación.');
    if (c.sourceUrl && !safeURL(c.sourceUrl)) throw new Error('La fuente guardada contiene una dirección no admitida.');
    if (c.fit!=='pending' && !c.requirement) throw new Error('Describe el requisito antes de registrar si cumple o no cumple.');
    if (c.authenticity==='confirmed' && (!c.country || !c.institution)) throw new Error('Indica institución y país antes de confirmar la autenticidad.');
    if (c.evidenceUrl && !safeURL(c.evidenceUrl)) throw new Error('La dirección de evidencia debe comenzar con https:// o http://.');
    if (c.evidenceUrl) c.evidenceUrl = safeURL(c.evidenceUrl);
    if ((c.authenticity === 'confirmed' || c.license === 'verified' || c.convalidation === 'verified') && !c.evidence) throw new Error('Describe la evidencia o el radicado antes de registrar una confirmación.');
    if (c.convalidation === 'exception_documented' && !c.convalidationReason) throw new Error('Documenta el fundamento de la excepción de convalidación.');
    if (c.country && normalize(c.country)!=='colombia' && c.convalidation==='not_applicable' && c.fit==='meets' && !c.convalidationReason) throw new Error('Explica por qué no aplica convalidación en este caso del exterior.');
    c.history = Array.isArray(input.history) ? input.history.slice(-50).map(h=>({date:text(h.date,40),reviewer:text(h.reviewer,180),action:text(h.action,120),status:text(h.status,40)})) : [];
    return c;
  }
  function csvCell(v) {
    let s = String(v ?? '');
    if (/^[\s]*[=+\-@]/.test(s) || /^[\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g,'""') + '"';
  }
  function csv(rows) { return '\ufeff' + rows.map(r=>r.map(csvCell).join(';')).join('\r\n'); }
  function parseBackup(raw) {
    if(typeof raw!=='string' || raw.length>15*1024*1024) throw new Error('El respaldo no es válido o supera el límite admitido.');
    const b = JSON.parse(raw);
    if (!b || b.app !== 'infihuila-verifica' || b.schemaVersion !== 1 || !Array.isArray(b.cases) || !Array.isArray(b.customSources) || b.cases.length > 5000 || b.customSources.length > 5000) throw new Error('El archivo no es un respaldo compatible de INFIHUILA Verifica.');
    const cases=b.cases.map(validateCase), customSources=b.customSources.map(s=>validateSource(s,true));
    if (new Set(cases.map(c=>c.id)).size!==cases.length || new Set(customSources.map(s=>s.id)).size!==customSources.length) throw new Error('El respaldo contiene identificadores duplicados.');
    return {cases,customSources,favorites:Array.isArray(b.favorites)?b.favorites.filter(s=>typeof s==='string').slice(0,5000):[],reviewer:text(b.reviewer,180)};
  }
  function mergeById(existing, incoming) { const m=new Map(existing.map(s=>[s.id,s])); for (const item of incoming) { const old=m.get(item.id),before=old?.updatedAt || (old?.reviewedAt?old.reviewedAt+'T00:00:00Z':''),after=item.updatedAt || (item.reviewedAt?item.reviewedAt+'T00:00:00Z':''); if (!old || (Number.isFinite(Date.parse(after)) && Date.parse(after)>=Date.parse(before))) m.set(item.id,item); } return [...m.values()]; }
  root.VerificaCore = {normalize,escapeHTML,safeURL,localDate,validDay,id,filterSources,status,validateSource,validateCase,csv,parseBackup,mergeById,categories,capabilities};
})(typeof window !== 'undefined' ? window : globalThis);
