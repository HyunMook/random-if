import { sql } from "drizzle-orm";
import { formats, questionOptions, type Question } from "./schema";

// Return the usual question shape in a single snapshot, preserving stage order.
export function formatQuestions(includeInactive = false) {
  return sql<Question[]>`(
    select coalesce(jsonb_agg(
      case when q->>'type' = 'pick' then q || jsonb_build_object('options', (
        select coalesce(jsonb_agg(${questionOptions.value} order by ${questionOptions.value}), '[]'::jsonb)
        from ${questionOptions}
        where ${questionOptions.formatId} = ${formats}.id
          and ${questionOptions.questionKey} = q->>'key'
          ${includeInactive ? sql.empty() : sql`and ${questionOptions.isActive}`}
      )) else q end order by ord
    ), '[]'::jsonb)
    from jsonb_array_elements(${formats.questions}) with ordinality as items(q, ord)
  )`;
}
