// Black-box smoke test using Node's built-in test runner & fetch (Node 18+).
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
process.env.DB_PATH = './data/test.db';
require('fs').rmSync('./data/test.db', { force: true });
const test = require('node:test');
const assert = require('node:assert');
const app = require('../src/app');

let server, base, token;
const call = (p, o = {}) => fetch(base + p, { ...o, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }), ...o.headers } });

test.before(() => new Promise((r) => { server = app.listen(0, () => { base = `http://localhost:${server.address().port}/api`; r(); }); }));
test.after(() => server.close());

test('signup validates input', async () => {
  const r = await call('/auth/signup', { method: 'POST', body: JSON.stringify({ name: 'A', email: 'bad', password: '1' }) });
  assert.equal(r.status, 400);
});
test('signup + login return JWT', async () => {
  let r = await call('/auth/signup', { method: 'POST', body: JSON.stringify({ name: 'Test User', email: 't@x.com', password: 'Passw0rd!' }) });
  assert.equal(r.status, 201);
  r = await call('/auth/login', { method: 'POST', body: JSON.stringify({ email: 't@x.com', password: 'Passw0rd!' }) });
  token = (await r.json()).token;
  assert.ok(token);
});
test('duplicate email rejected', async () => {
  const r = await call('/auth/signup', { method: 'POST', body: JSON.stringify({ name: 'Test User', email: 't@x.com', password: 'Passw0rd!' }) });
  assert.equal(r.status, 409);
});
test('tasks require auth', async () => {
  const saved = token; token = null;
  const r = await call('/tasks'); token = saved;
  assert.equal(r.status, 401);
});
test('full CRUD', async () => {
  let r = await call('/tasks', { method: 'POST', body: JSON.stringify({ title: 'Write report', description: 'APA 7', dueDate: '2026-12-20' }) });
  assert.equal(r.status, 201);
  const { task } = await r.json();
  r = await call(`/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ isCompleted: true }) });
  assert.equal((await r.json()).task.isCompleted, true);
  r = await call(`/tasks/${task.id}`, { method: 'PUT', body: JSON.stringify({ title: 'Write final report' }) });
  assert.equal((await r.json()).task.title, 'Write final report');
  r = await call('/tasks');
  assert.equal((await r.json()).tasks.length, 1);
  r = await call(`/tasks/${task.id}`, { method: 'DELETE' });
  assert.equal(r.status, 204);
  r = await call(`/tasks/${task.id}`, { method: 'DELETE' });
  assert.equal(r.status, 404);
});
test('task validation', async () => {
  const r = await call('/tasks', { method: 'POST', body: JSON.stringify({ title: '', dueDate: '20-12-2026' }) });
  assert.equal(r.status, 400);
});
