-- AI code coach: keep the public judge evidence with each submission so the
-- coach can explain a failure without re-running the judge and without ever
-- reading hidden test inputs.
ALTER TABLE "practice_submissions" ADD COLUMN IF NOT EXISTS "judgeResult" jsonb;

-- Reversible:
-- ALTER TABLE "practice_submissions" DROP COLUMN IF EXISTS "judgeResult";
