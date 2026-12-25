'use client';
import { useMemo, useRef, type Dispatch, type SetStateAction } from 'react';
import { ArrowUpRight, Braces, Download, FileUp } from 'lucide-react';
import benchmark from '@/lib/benchmark';
import { findCase } from '@/lib/evaluation';
import { canonicalClause, orderFindings, riskFindings } from '@/lib/inspection';
import { MAX_REVIEW_BYTES, describeProblem, parseReview, scoreOwnReview, type ParsedReview } from '@/lib/own-review';
import { localizedReadout } from '@/lib/presentation';
import { locateSource } from '@/lib/scoring';
import { useLocale } from './locale';
import { FindingTag, LocatedTag, Segmented, Severity, download } from './primitives';
import { ScoreBand } from './scores';

/** The text in the field and what became of it. `parsed` is null until the text as it stands has been checked. */
export type OwnDraft = { caseId: string; text: string; file: string; parsed: ParsedReview | null };

const shape = `{
  "clauses": [{"clause_type": "governing_law", "text": "…"}],
  "risk_flags": [{"clause_type": "term", "severity": "high", "rationale": "…"}],
  "citations": [{"clause_type": "term", "quote": "…"}],
  "abstentions": []
}`;

/**
 * Scores a review the reader opens or pastes. The text stays in this page: it is parsed, validated
 * and scored here, and nothing in this view makes a request or writes to storage.
 */
export function OwnReview({ draft, onDraft }: { draft: OwnDraft; onDraft: Dispatch<SetStateAction<OwnDraft>> }) {
  const { t, locale, label, caseTitle } = useLocale();
  const { caseId, text, file, parsed } = draft;
  const item = findCase(caseId), title = caseTitle(item.id, item.title);
  const picker = useRef<HTMLInputElement>(null), reading = useRef(0);
  const review = parsed?.review;
  const result = useMemo(() => {
    if (!review) return null;
    const run = scoreOwnReview(item, review, benchmark);
    return { run, rows: orderFindings(riskFindings(item.gold, review, run.scores)), quotes: review.citations.map(citation => ({ ...citation, key: canonicalClause(item.gold.clause_aliases, citation.clause_type), located: locateSource(item.source, citation.quote) !== null })) };
  }, [item, review]);
  const problem = parsed?.problem && describeProblem(parsed.problem, locale);
  const name = (key: string) => label(key) || t('(no name)', '(ohne Bezeichnung)');
  const open = result?.rows.filter(row => row.status !== 'Match').length ?? 0;

  // Any edit outdates the result, and a file still being read must not overwrite the edit.
  const edit = (value: string) => { reading.current++; onDraft(old => ({ ...old, text: value, file: '', parsed: null })); };
  async function read(chosen: File) {
    const turn = ++reading.current;
    let next: Pick<OwnDraft, 'text' | 'parsed'>;
    if (chosen.size > MAX_REVIEW_BYTES) next = { text: '', parsed: { problem: { kind: 'size' } } };
    else try {
      const content = await chosen.text();
      next = { text: content, parsed: parseReview(content) };
    } catch { next = { text: '', parsed: { problem: { kind: 'unreadable' } } }; }
    if (turn === reading.current) onDraft(old => ({ ...old, ...next, file: chosen.name }));
  }

  return <div className="own-review">
    <section className="panel" aria-labelledby="own-heading">
      <div className="panel-heading"><div><h2 id="own-heading">{t('Score your own review', 'Eigene Prüfung bewerten')}</h2><p>{t('Open or paste a review of one of the synthetic contracts as JSON. It is checked and scored in this browser and is never sent to a server.', 'Eine Prüfung eines der synthetischen Verträge als JSON öffnen oder einfügen. Sie wird in diesem Browser geprüft und bewertet und nie an einen Server gesendet.')}</p></div>
        <div className="provenance-actions"><button className="button button-quiet" onClick={() => download(`${item.id}-synthetic-contract.md`, item.source, 'text/markdown')}><Download aria-hidden="true" />{t('Contract (.md)', 'Vertrag (.md)')}</button><a className="button button-quiet" href={`${benchmark.repository}/blob/${benchmark.sourceCommit}/schemas/review-output.schema.json`} target="_blank" rel="noreferrer">{t('Review format', 'Prüfungsformat')}<ArrowUpRight aria-hidden="true" /></a></div></div>
      <div className="own-form">
        <Segmented legend={t('Score against', 'Bewerten gegen')} name="own-contract" value={caseId} options={benchmark.cases.map(entry => ({ value: entry.id, label: caseTitle(entry.id, entry.title) }))} onChange={value => onDraft(old => ({ ...old, caseId: value }))} />
        <div className="own-field"><label htmlFor="own-text">{t('Review JSON', 'Prüfung als JSON')}</label>
          <textarea id="own-text" value={text} onChange={event => edit(event.target.value)} placeholder={shape} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-invalid={!!problem} aria-describedby="own-hint own-problem" />
          <p id="own-hint" className="deck-hint">{file ? `${t('File', 'Datei')}: ${file}` : t(`Up to ${MAX_REVIEW_BYTES / 1024} KiB. Quotations are looked up in the selected contract. The text is cleared when the page is reloaded.`, `Bis ${MAX_REVIEW_BYTES / 1024} KiB. Zitate werden im gewählten Vertrag gesucht. Beim Neuladen der Seite wird der Text gelöscht.`)}</p></div>
        <div id="own-problem" role="alert">{problem && <div className="own-problem"><p>{problem.summary}</p>{problem.details.length > 0 && <ul>{problem.details.map((detail, index) => <li key={index}>{detail}</li>)}</ul>}</div>}</div>
        <div className="button-row"><button className="button" onClick={() => onDraft(old => ({ ...old, parsed: parseReview(old.text) }))}>{t('Score this review', 'Prüfung bewerten')}</button>
          <button className="button button-quiet" onClick={() => picker.current?.click()}><FileUp aria-hidden="true" />{t('Open a JSON file', 'JSON-Datei öffnen')}</button>
          {(text || parsed) && <button className="button button-quiet" onClick={() => edit('')}>{t('Clear', 'Leeren')}</button>}
          {/* Emptied after each choice, so that choosing the same file again reads its current content. */}
          <input ref={picker} type="file" accept=".json,application/json" hidden onChange={event => { const chosen = event.target.files?.[0]; event.target.value = ''; if (chosen) void read(chosen); }} /></div>
        <p className="deck-hint" role="status">{result && t(`Scored against: ${title}. Findings that differ from the reference: ${open}.`, `Bewertet gegen: ${title}. Abweichungen von der Referenz: ${open}.`)}</p>
      </div>
    </section>
    {result && <>
      <section className="own-result" aria-labelledby="own-result-heading"><div className="panel-heading flat"><div><h2 id="own-result-heading">{t('Your review', 'Eigene Prüfung')}: {title}</h2><p>{t('These are differences from a bounded reference judgment, not a legal release decision. The figures above the tabs still describe the fixed example.', 'Dies sind Abweichungen von einer begrenzten Referenzbeurteilung, keine rechtliche Freigabe. Die Werte oberhalb der Reiter beschreiben weiterhin das feste Beispiel.')}</p></div>
        <button className="button button-quiet" onClick={() => download(`${item.id}-own-review-evaluation.json`, JSON.stringify(result.run, null, 2))}><Braces aria-hidden="true" />{t('Result JSON', 'Ergebnis-JSON')}</button></div>
        <ScoreBand run={result.run} points={localizedReadout(item.gold, result.run.review, result.run.scores, locale)} /></section>
      <section className="panel" aria-labelledby="own-findings-heading"><div className="panel-heading"><div><h2 id="own-findings-heading">{t('Findings', 'Feststellungen')}</h2><p>{t('Each risk the reference or your review raised, most serious first.', 'Risiken aus Referenz und eigener Prüfung, nach Relevanz geordnet.')}</p></div></div>
        <div className="table-scroll" tabIndex={0} role="region" aria-label={t('Findings table; scroll horizontally', 'Tabelle der Feststellungen; horizontal scrollbar')}><table className="data-table"><thead><tr><th scope="col">{t('Clause', 'Klausel')}</th><th scope="col">{t('Finding', 'Feststellung')}</th><th scope="col">{t('Reference', 'Referenz')}</th><th scope="col">{t('Your review', 'Eigene Prüfung')}</th></tr></thead>
          <tbody>{result.rows.map(row => <tr key={row.key}><th scope="row">{name(row.key)}</th><td><FindingTag finding={row} /></td><td><Severity value={row.expected} /></td><td><span className="severity-stack">{row.severities.length ? [...new Set(row.severities)].map(value => <Severity key={value} value={value} />) : <Severity />}</span></td></tr>)}</tbody></table></div></section>
      <section className="panel" aria-labelledby="own-quotes-heading"><div className="panel-heading"><div><h2 id="own-quotes-heading">{t('Quotations', 'Zitate')}</h2><p>{t('Every passage your review quoted, checked against the contract text.', 'Alle Zitate der eigenen Prüfung, mit dem Vertragstext abgeglichen.')}</p></div></div>
        {result.quotes.length ? <ul className="change-list own-quotes">{result.quotes.map((quote, index) => <li key={index}><span className="quote-number">{index + 1}</span><div className="change-body"><strong>{name(quote.key)}</strong><blockquote lang="en">“{quote.quote}”</blockquote></div><LocatedTag located={quote.located} /></li>)}</ul> : <p className="change-empty">{t('Your review contains no quotations.', 'Die eigene Prüfung enthält keine Zitate.')}</p>}</section>
    </>}
  </div>;
}
