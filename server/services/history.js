async function recordChange(client, projectId, userId, fieldName, oldValue, newValue) {
  await client.query(`
    INSERT INTO project_history (project_id, changed_by, field_name, old_value, new_value)
    VALUES ($1, $2, $3, $4, $5)
  `, [projectId, userId, fieldName, oldValue?.toString() || null, newValue?.toString() || null]);
}

module.exports = { recordChange };
