const express = require('express');
const { z } = require('zod');
const { db } = require('../db');
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(requireAuth);

const dateField = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be YYYY-MM-DD')
  .refine((d) => !Number.isNaN(Date.parse(d)), 'Due date is not a valid date')
  .nullable()
  .optional();

const createSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120, 'Title is too long (max 120)'),
  description: z.string().trim().max(1000, 'Description is too long (max 1000)').optional().default(''),
  dueDate: dateField,
});
const updateSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(120).optional(),
    description: z.string().trim().max(1000).optional(),
    dueDate: dateField,
    isCompleted: z.boolean().optional(),
  })
  .refine((o) => Object.keys(o).length > 0, 'Provide at least one field to update');

const toDto = (r) => ({
  id: r.id,
  title: r.title,
  description: r.description,
  dueDate: r.due_date,
  isCompleted: !!r.is_completed,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});
const getOwned = (id, userId) => db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId);
const parseId = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) { res.status(400).json({ error: 'Invalid task id' }); return null; }
  return id;
};

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY is_completed ASC, due_date IS NULL, due_date ASC, id DESC').all(req.user.id);
  res.json({ tasks: rows.map(toDto) });
});

router.post('/', validate(createSchema), (req, res) => {
  const { title, description, dueDate } = req.body;
  const info = db.prepare('INSERT INTO tasks (user_id, title, description, due_date) VALUES (?, ?, ?, ?)').run(req.user.id, title, description, dueDate ?? null);
  res.status(201).json({ task: toDto(getOwned(info.lastInsertRowid, req.user.id)) });
});

const update = (req, res) => {
  const id = parseId(req, res); if (id === null) return;
  const existing = getOwned(id, req.user.id);
  if (!existing) return res.status(404).json({ error: 'Task not found' });
  const b = req.body;
  db.prepare(`UPDATE tasks SET title = ?, description = ?, due_date = ?, is_completed = ?, updated_at = datetime('now') WHERE id = ?`).run(
    b.title ?? existing.title,
    b.description ?? existing.description,
    b.dueDate === undefined ? existing.due_date : b.dueDate,
    b.isCompleted === undefined ? existing.is_completed : b.isCompleted ? 1 : 0,
    id
  );
  res.json({ task: toDto(getOwned(id, req.user.id)) });
};
router.put('/:id', validate(updateSchema), update);
router.patch('/:id', validate(updateSchema), update);

router.delete('/:id', (req, res) => {
  const id = parseId(req, res); if (id === null) return;
  const info = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(id, req.user.id);
  if (!info.changes) return res.status(404).json({ error: 'Task not found' });
  res.status(204).end();
});

module.exports = router;
