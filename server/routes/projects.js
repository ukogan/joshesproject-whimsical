const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');
const historyService = require('../services/history');

const router = express.Router();

// List projects with filtering and sorting
router.get('/', requireAuth, async (req, res) => {
  try {
    const { department_id, contact_id, status, sort_by, sort_order, stale_only } = req.query;

    let query = `
      SELECT
        p.id,
        p.name,
        p.department_id,
        d.name as department_name,
        p.status,
        p.progress_summary,
        p.website_url,
        p.slack_channel,
        p.stale_threshold_days,
        p.created_at,
        p.updated_at,
        p.created_by,
        p.updated_by,
        u_created.display_name as created_by_name,
        u_updated.display_name as updated_by_name,
        (
          SELECT json_agg(json_build_object(
            'id', pc_u.id,
            'username', pc_u.username,
            'displayName', pc_u.display_name,
            'isPrimary', pc.is_primary
          ))
          FROM project_contacts pc
          JOIN users pc_u ON pc.user_id = pc_u.id
          WHERE pc.project_id = p.id
        ) as contacts,
        CASE
          WHEN p.updated_at < NOW() - (p.stale_threshold_days || ' days')::interval
            AND p.status NOT IN ('completed', 'cancelled')
          THEN true
          ELSE false
        END as is_stale,
        CASE
          WHEN p.updated_at < NOW() - ((p.stale_threshold_days - 7) || ' days')::interval
            AND p.updated_at >= NOW() - (p.stale_threshold_days || ' days')::interval
            AND p.status NOT IN ('completed', 'cancelled')
          THEN true
          ELSE false
        END as is_warning
      FROM projects p
      LEFT JOIN departments d ON p.department_id = d.id
      LEFT JOIN users u_created ON p.created_by = u_created.id
      LEFT JOIN users u_updated ON p.updated_by = u_updated.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 0;

    if (department_id) {
      paramCount++;
      query += ` AND p.department_id = $${paramCount}`;
      params.push(department_id);
    }

    if (contact_id) {
      paramCount++;
      query += ` AND EXISTS (
        SELECT 1 FROM project_contacts pc WHERE pc.project_id = p.id AND pc.user_id = $${paramCount}
      )`;
      params.push(contact_id);
    }

    if (status) {
      paramCount++;
      query += ` AND p.status = $${paramCount}`;
      params.push(status);
    }

    if (stale_only === 'true') {
      query += ` AND p.updated_at < NOW() - (p.stale_threshold_days || ' days')::interval
                 AND p.status NOT IN ('completed', 'cancelled')`;
    }

    // Sorting
    const validSortColumns = ['name', 'department_name', 'status', 'updated_at', 'created_at'];
    const sortColumn = validSortColumns.includes(sort_by) ? sort_by : 'updated_at';
    const sortDirection = sort_order === 'asc' ? 'ASC' : 'DESC';

    if (sortColumn === 'department_name') {
      query += ` ORDER BY d.name ${sortDirection} NULLS LAST`;
    } else {
      query += ` ORDER BY p.${sortColumn} ${sortDirection}`;
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('List projects error:', error);
    res.status(500).json({ error: 'Failed to list projects' });
  }
});

// Get stale projects count (for header badge)
router.get('/stale', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT COUNT(*) as count
      FROM projects
      WHERE updated_at < NOW() - (stale_threshold_days || ' days')::interval
        AND status NOT IN ('completed', 'cancelled')
    `);
    res.json({ count: parseInt(result.rows[0].count, 10) });
  } catch (error) {
    console.error('Get stale count error:', error);
    res.status(500).json({ error: 'Failed to get stale count' });
  }
});

// Export projects as CSV
router.get('/export/csv', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.name as "Project Name",
        d.name as "Department",
        p.status as "Status",
        p.progress_summary as "Progress Summary",
        p.website_url as "Website URL",
        p.slack_channel as "Slack Channel",
        (
          SELECT string_agg(u.display_name, ', ')
          FROM project_contacts pc
          JOIN users u ON pc.user_id = u.id
          WHERE pc.project_id = p.id AND pc.is_primary = true
        ) as "Primary Contacts",
        p.stale_threshold_days as "Stale Threshold (Days)",
        p.created_at as "Created At",
        p.updated_at as "Last Updated"
      FROM projects p
      LEFT JOIN departments d ON p.department_id = d.id
      ORDER BY p.updated_at DESC
    `);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No projects to export' });
    }

    // Generate CSV
    const headers = Object.keys(result.rows[0]);
    const csvRows = [headers.join(',')];

    for (const row of result.rows) {
      const values = headers.map(header => {
        const val = row[header];
        if (val === null || val === undefined) return '';
        const str = String(val);
        // Escape quotes and wrap in quotes if contains comma or quote
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      });
      csvRows.push(values.join(','));
    }

    const csv = csvRows.join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="projects-${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('Export CSV error:', error);
    res.status(500).json({ error: 'Failed to export projects' });
  }
});

// Get single project
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT
        p.*,
        d.name as department_name,
        u_created.display_name as created_by_name,
        u_updated.display_name as updated_by_name,
        CASE
          WHEN p.updated_at < NOW() - (p.stale_threshold_days || ' days')::interval
            AND p.status NOT IN ('completed', 'cancelled')
          THEN true
          ELSE false
        END as is_stale
      FROM projects p
      LEFT JOIN departments d ON p.department_id = d.id
      LEFT JOIN users u_created ON p.created_by = u_created.id
      LEFT JOIN users u_updated ON p.updated_by = u_updated.id
      WHERE p.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Get contacts
    const contactsResult = await pool.query(`
      SELECT u.id, u.username, u.display_name, u.email, pc.is_primary
      FROM project_contacts pc
      JOIN users u ON pc.user_id = u.id
      WHERE pc.project_id = $1
      ORDER BY pc.is_primary DESC, u.display_name
    `, [id]);

    // Get recent history
    const historyResult = await pool.query(`
      SELECT ph.*, u.display_name as changed_by_name
      FROM project_history ph
      LEFT JOIN users u ON ph.changed_by = u.id
      WHERE ph.project_id = $1
      ORDER BY ph.changed_at DESC
      LIMIT 10
    `, [id]);

    const project = result.rows[0];
    res.json({
      ...project,
      contacts: contactsResult.rows.map(c => ({
        id: c.id,
        username: c.username,
        displayName: c.display_name,
        email: c.email,
        isPrimary: c.is_primary,
      })),
      recentHistory: historyResult.rows.map(h => ({
        id: h.id,
        fieldName: h.field_name,
        oldValue: h.old_value,
        newValue: h.new_value,
        changedAt: h.changed_at,
        changedByName: h.changed_by_name,
      })),
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ error: 'Failed to get project' });
  }
});

// Get full project history
router.get('/:id/history', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT ph.*, u.display_name as changed_by_name
      FROM project_history ph
      LEFT JOIN users u ON ph.changed_by = u.id
      WHERE ph.project_id = $1
      ORDER BY ph.changed_at DESC
    `, [id]);

    res.json(result.rows.map(h => ({
      id: h.id,
      fieldName: h.field_name,
      oldValue: h.old_value,
      newValue: h.new_value,
      changedAt: h.changed_at,
      changedByName: h.changed_by_name,
    })));
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ error: 'Failed to get history' });
  }
});

// Create project
router.post('/', requireAuth, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const {
      name,
      department_id,
      status,
      progress_summary,
      website_url,
      slack_channel,
      stale_threshold_days,
      contacts,
    } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Project name required' });
    }

    const result = await client.query(`
      INSERT INTO projects (
        name, department_id, status, progress_summary, website_url,
        slack_channel, stale_threshold_days, created_by, updated_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8)
      RETURNING *
    `, [
      name,
      department_id || null,
      status || 'planning',
      progress_summary || null,
      website_url || null,
      slack_channel || null,
      stale_threshold_days || 30,
      req.session.userId,
    ]);

    const project = result.rows[0];

    // Add contacts
    if (contacts && contacts.length > 0) {
      for (const contact of contacts) {
        await client.query(`
          INSERT INTO project_contacts (project_id, user_id, is_primary)
          VALUES ($1, $2, $3)
        `, [project.id, contact.userId, contact.isPrimary || false]);
      }
    }

    await client.query('COMMIT');
    res.status(201).json(project);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create project error:', error);
    res.status(500).json({ error: 'Failed to create project' });
  } finally {
    client.release();
  }
});

// Update project
router.put('/:id', requireAuth, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const {
      name,
      department_id,
      status,
      progress_summary,
      website_url,
      slack_channel,
      stale_threshold_days,
      contacts,
    } = req.body;

    // Get current project for history tracking
    const currentResult = await client.query('SELECT * FROM projects WHERE id = $1', [id]);
    if (currentResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Project not found' });
    }

    const current = currentResult.rows[0];

    // Track changes
    const fieldsToTrack = {
      name,
      department_id,
      status,
      progress_summary,
      website_url,
      slack_channel,
      stale_threshold_days,
    };

    for (const [field, newValue] of Object.entries(fieldsToTrack)) {
      if (newValue !== undefined) {
        const oldValue = current[field];
        if (String(oldValue) !== String(newValue)) {
          await historyService.recordChange(client, id, req.session.userId, field, oldValue, newValue);
        }
      }
    }

    // Update project
    const result = await client.query(`
      UPDATE projects SET
        name = COALESCE($1, name),
        department_id = $2,
        status = COALESCE($3, status),
        progress_summary = $4,
        website_url = $5,
        slack_channel = $6,
        stale_threshold_days = COALESCE($7, stale_threshold_days),
        updated_at = NOW(),
        updated_by = $8
      WHERE id = $9
      RETURNING *
    `, [
      name,
      department_id,
      status,
      progress_summary,
      website_url,
      slack_channel,
      stale_threshold_days,
      req.session.userId,
      id,
    ]);

    // Update contacts if provided
    if (contacts !== undefined) {
      // Get current contacts for history
      const currentContactsResult = await client.query(`
        SELECT user_id, is_primary FROM project_contacts WHERE project_id = $1
      `, [id]);
      const currentContacts = currentContactsResult.rows;

      // Delete existing contacts
      await client.query('DELETE FROM project_contacts WHERE project_id = $1', [id]);

      // Add new contacts
      if (contacts && contacts.length > 0) {
        for (const contact of contacts) {
          await client.query(`
            INSERT INTO project_contacts (project_id, user_id, is_primary)
            VALUES ($1, $2, $3)
          `, [id, contact.userId, contact.isPrimary || false]);
        }
      }

      // Record contacts change
      const oldContactIds = currentContacts.map(c => c.user_id).sort().join(',');
      const newContactIds = (contacts || []).map(c => c.userId).sort().join(',');
      if (oldContactIds !== newContactIds) {
        await historyService.recordChange(client, id, req.session.userId, 'contacts', oldContactIds, newContactIds);
      }
    }

    await client.query('COMMIT');
    res.json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update project error:', error);
    res.status(500).json({ error: 'Failed to update project' });
  } finally {
    client.release();
  }
});

// Delete project
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM projects WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ message: 'Project deleted' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

module.exports = router;
