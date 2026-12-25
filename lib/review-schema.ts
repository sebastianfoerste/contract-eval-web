import { z } from 'zod';

export const severitySchema = z.enum(['low', 'medium', 'high']);
/** The harness's review-output shape. The bundled fixtures and a review opened in the browser are read through this one definition. */
export const reviewSchema = z.object({
  clauses: z.array(z.object({ clause_type: z.string(), text: z.string() })),
  risk_flags: z.array(z.object({ clause_type: z.string(), severity: severitySchema, rationale: z.string() })),
  citations: z.array(z.object({ clause_type: z.string(), quote: z.string() })),
  abstentions: z.array(z.object({ clause_type: z.string(), reason: z.string() })),
});
