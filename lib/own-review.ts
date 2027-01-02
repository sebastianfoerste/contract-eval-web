import type { z } from 'zod';
import type benchmark from './benchmark';
import type { BenchmarkCase } from './evaluation';
import { copy, type Locale } from './i18n.ts';
import { reviewSchema } from './review-schema.ts';
import { scoreReview, type Review, type Scores } from './scoring.ts';

/*
 * Scoring of a reviewer's own review JSON. Everything here runs in the browser on text the page
 * already holds: this module and its view make no request and write to no storage.
 */

export const MAX_REVIEW_BYTES = 256 * 1024;

/** Like the harness's ReviewOutput: abstentions may be left out and unknown fields are ignored. */
const ownReviewSchema = reviewSchema.extend({ abstentions: reviewSchema.shape.abstentions.default([]) });

export type ShapeIssue = { path: string; problem: 'missing' | 'type' | 'severity'; expected: string; received: string };
export type ReviewProblem = { kind: 'empty' | 'size' | 'unreadable' } | { kind: 'json'; detail: string } | { kind: 'shape'; issues: ShapeIssue[] };
export type ParsedReview = { review: Review; problem?: undefined } | { review?: undefined; problem: ReviewProblem };

/** `risk_flags[2].severity`, counted from zero as in the JSON itself. */
const pathText = (path: PropertyKey[]) => path.reduce<string>((text, part) => typeof part === 'number' ? `${text}[${part}]` : text ? `${text}.${String(part)}` : String(part), '');

/** The JSON type of a value; `undefined` stands for a field that is missing. */
const typeName = (value: unknown) => value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;

/** Needs issues that carry their input, so the parse sets `reportInput`. */
function shapeIssue(issue: z.core.$ZodIssue): ShapeIssue {
  const path = pathText(issue.path), received = typeName(issue.input);
  // Severity is the only enum of the shape, and a wrong or missing enum value has its own issue code.
  if (issue.code === 'invalid_value') {
    if (typeof issue.input === 'string') return { path, problem: 'severity', expected: 'severity', received: issue.input };
    return { path, problem: received === 'undefined' ? 'missing' : 'type', expected: 'severity', received };
  }
  if (issue.code !== 'invalid_type') return { path, problem: 'type', expected: '', received: '' };
  return { path, problem: received === 'undefined' ? 'missing' : 'type', expected: issue.expected, received };
}

export function parseReview(text: string): ParsedReview {
  const json = text.replace(/^\uFEFF/, '');
  if (!json.trim()) return { problem: { kind: 'empty' } };
  if (new TextEncoder().encode(json).length > MAX_REVIEW_BYTES) return { problem: { kind: 'size' } };
  let value: unknown;
  try { value = JSON.parse(json); } catch (cause) { return { problem: { kind: 'json', detail: cause instanceof Error ? cause.message : '' } }; }
  const parsed = ownReviewSchema.safeParse(value, { reportInput: true });
  return parsed.success ? { review: parsed.data } : { problem: { kind: 'shape', issues: parsed.error.issues.map(shapeIssue) } };
}

const SHOWN_ISSUES = 8;
const germanTypes: Record<string, string> = { string: 'Text', array: 'Liste', object: 'Objekt', number: 'Zahl', boolean: 'Wahrheitswert' };
const shorten = (value: string) => value.length > 40 ? `${value.slice(0, 40)}…` : value;

function issueText(issue: ShapeIssue, locale: Locale) {
  const type = (name: string) => name === 'severity' ? copy(locale, 'low, medium or high', 'low, medium oder high') : copy(locale, name, germanTypes[name] ?? name);
  const place = issue.path || copy(locale, 'The document', 'Das Dokument');
  if (issue.problem === 'missing') return copy(locale, `${place} is missing. Expected: ${type(issue.expected)}.`, `${place} fehlt. Erwartet: ${type(issue.expected)}.`);
  const received = issue.problem === 'severity' ? `“${shorten(issue.received)}”` : type(issue.received);
  return copy(locale, `${place} has the wrong value. Expected: ${type(issue.expected)}. Found: ${received}.`, `${place} hat einen falschen Wert. Erwartet: ${type(issue.expected)}. Gefunden: ${received}.`);
}

/** What is wrong with the input, in the interface language: one summary and, for a wrong shape, the first places to correct. */
export function describeProblem(problem: ReviewProblem, locale: Locale): { summary: string; details: string[] } {
  switch (problem.kind) {
    case 'empty': return { summary: copy(locale, 'Paste a review or choose a JSON file first.', 'Bitte zuerst eine Prüfung einfügen oder eine JSON-Datei wählen.'), details: [] };
    case 'size': return { summary: copy(locale, `The review is larger than ${MAX_REVIEW_BYTES / 1024} KiB and was not read.`, `Die Prüfung ist größer als ${MAX_REVIEW_BYTES / 1024} KiB und wurde nicht eingelesen.`), details: [] };
    case 'unreadable': return { summary: copy(locale, 'The browser could not read this file.', 'Der Browser konnte diese Datei nicht lesen.'), details: [] };
    case 'json': return { summary: copy(locale, 'This is not valid JSON.', 'Das ist kein gültiges JSON.'), details: problem.detail ? [copy(locale, `Browser message: ${problem.detail}`, `Meldung des Browsers: ${problem.detail}`)] : [] };
    case 'shape': {
      const { issues } = problem, more = issues.length - SHOWN_ISSUES;
      return {
        summary: copy(locale, 'This JSON does not match the review format.', 'Dieses JSON entspricht nicht dem Prüfungsformat.'),
        details: [...issues.slice(0, SHOWN_ISSUES).map(issue => issueText(issue, locale)), ...(more > 0 ? [copy(locale, `${more} more not shown.`, `${more} weitere nicht angezeigt.`)] : [])],
      };
    }
  }
}

export type OwnEvaluation = {
  caseId: string; scores: Scores; review: Review;
  provenance: { sourceCommit: string; hashes: { source: string; gold: string }; evaluator: string; goldStatus: string; adapter: string };
};

/** Score a review against one bundled case with the scorer that grades the fixtures. */
export function scoreOwnReview(item: Pick<BenchmarkCase, 'id' | 'source' | 'gold' | 'hashes'>, review: Review, edition: Pick<typeof benchmark, 'sourceCommit' | 'goldStatus'>): OwnEvaluation {
  return {
    caseId: item.id, scores: scoreReview(item.source, item.gold, review), review,
    provenance: {
      sourceCommit: edition.sourceCommit, hashes: { source: item.hashes.source, gold: item.hashes.gold },
      evaluator: 'web-v1 / Python score_review parity', goldStatus: edition.goldStatus, adapter: 'own review JSON, scored in the browser',
    },
  };
}
