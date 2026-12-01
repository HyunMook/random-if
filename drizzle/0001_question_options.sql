CREATE TABLE "question_options" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"format_id" text NOT NULL,
	"question_key" text NOT NULL,
	"value" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "question_options_format_id_question_key_value_unique" UNIQUE("format_id","question_key","value")
);
--> statement-breakpoint
ALTER TABLE "question_options" ADD CONSTRAINT "question_options_format_id_formats_id_fk" FOREIGN KEY ("format_id") REFERENCES "public"."formats"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
-- Give each pick question a stable key before moving its choices into rows.
UPDATE formats f SET questions = (
  SELECT jsonb_agg(CASE WHEN q->>'type' = 'pick' THEN q || jsonb_build_object('key',
    COALESCE(q->>'key', CASE q->>'label'
      WHEN '성별' THEN 'gender'
      WHEN '직업' THEN 'occupation'
      WHEN '국적' THEN 'nationality'
      WHEN '취미' THEN 'hobby'
      WHEN '이상형' THEN 'ideal_partner'
      WHEN '첫마디 무드' THEN 'opening_mood'
      WHEN '지원 직무' THEN 'position'
      WHEN '전 직장' THEN 'previous_employer'
      WHEN '퇴사 사유' THEN 'reason_for_leaving'
      WHEN '특기' THEN 'skill'
      ELSE q->>'label' END)) ELSE q END ORDER BY ord)
  FROM jsonb_array_elements(f.questions) WITH ORDINALITY AS items(q, ord)
) WHERE jsonb_array_length(f.questions) > 0;
--> statement-breakpoint
INSERT INTO question_options (format_id, question_key, value)
SELECT f.id, q->>'key', v FROM formats f
CROSS JOIN LATERAL jsonb_array_elements(f.questions) q
CROSS JOIN LATERAL jsonb_array_elements_text(q->'options') v
WHERE q->>'type' = 'pick'
ON CONFLICT DO NOTHING;
--> statement-breakpoint
-- Keep retired values found only in recordings available for validation.
INSERT INTO question_options (format_id, question_key, value, is_active)
SELECT DISTINCT f.id, q->>'key', s->>'result', false FROM plays p
JOIN formats f ON f.id = p.format_id
CROSS JOIN LATERAL jsonb_array_elements(f.questions) q
CROSS JOIN LATERAL jsonb_array_elements(p.steps) s
WHERE q->>'type' = 'pick' AND q->>'label' = s->>'question'
ON CONFLICT DO NOTHING;
