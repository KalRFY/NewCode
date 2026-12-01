-- ============================================================================
-- ROAD TO EASY DIFFICULTY GROUPS
-- Run this if Road to Easy has already been seeded in Supabase.
-- Easy: beginner foundations
-- Medium: bridge exercises toward Blind 75 Easy patterns
-- ============================================================================

UPDATE public.katas
SET difficulty = 9
WHERE module = 'road-to-easy'
  AND slug IN (
    'rte-1-hello-world',
    'rte-2-sum',
    'rte-3-minutes',
    'rte-4-next',
    'rte-5-is-zero',
    'rte-6-even-odd',
    'rte-7-equal',
    'rte-8-largest',
    'rte-9-length',
    'rte-10-concat',
    'rte-11-lowercase',
    'rte-12-reverse',
    'rte-13-first-element',
    'rte-14-last-element',
    'rte-15-sum-array',
    'rte-16-find-index',
    'rte-17-create-dict',
    'rte-18-check-key',
    'rte-19-get-value'
  );

UPDATE public.katas
SET difficulty = 7
WHERE module = 'road-to-easy'
  AND slug IN (
    'rte-20-missing-comp',
    'rte-21-count-positive',
    'rte-22-count-even',
    'rte-23-filter-greater',
    'rte-24-max-array',
    'rte-25-is-sorted',
    'rte-26-count-character',
    'rte-27-frequency-dict',
    'rte-28-most-frequent',
    'rte-29-contains-pair-sum',
    'rte-30-two-sum-indices'
  );
