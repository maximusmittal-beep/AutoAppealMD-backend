import express from 'express';
import { requireAuth } from '../middleware/auth.js';
const router = express.Router();
router.post('/import', requireAuth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({error:'forbidden'});
  const pack = req.body;
  const items = Array.isArray(pack) ? pack : (pack.templates || []);
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({error:'no templates provided'});
  const col = req.db.collection('templates');
  let inserted=0, updated=0, skipped=0;
  for (const t of items) {
    if (!t.id) { skipped++; continue; }
    const existing = await col.findOne({id: t.id});
    if (existing) { await col.updateOne({id: t.id}, {$set: t}); updated++; }
    else { await col.insertOne(t); inserted++; }
  }
  res.json({inserted, updated, skipped});
});
router.get('/list', requireAuth, async (req, res) => {
  const { service_type, category, payer } = req.query;
  const q = {};
  if (service_type) q.service_type = service_type;
  if (category) q.category = category;
  if (payer) q.payer = payer;
  const items = await req.db.collection('templates').find(q, {projection:{body_markdown:0}}).limit(200).toArray();
  res.json({items});
});
router.get('/:id', requireAuth, async (req, res) => {
  const item = await req.db.collection('templates').findOne({id: req.params.id});
  if (!item) return res.status(404).json({error:'not found'});
  res.json(item);
});
export default router;