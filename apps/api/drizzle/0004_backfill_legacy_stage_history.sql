UPDATE role_applications
SET stage_history_json = json_array(json_object('stage', stage, 'reachedAt', updated_at))
WHERE stage_history_json = '[]';
