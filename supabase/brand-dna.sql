-- GENTAGAI Phase 1: One-link Business DNA — run once in Supabase → SQL Editor.
-- Adds one column to hold the structured DNA (colors, fonts, logo, products,
-- photos, source URL). Brand name, niche, audience, tones and the BISHOP
-- Memory entry save without this; only the structured details need it.

alter table public.brand_profiles add column if not exists dna jsonb;
