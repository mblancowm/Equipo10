-- Candidate profiles use stable synthetic identifiers; do not retain candidate names.
ALTER TABLE candidate_profiles DROP COLUMN display_name;
