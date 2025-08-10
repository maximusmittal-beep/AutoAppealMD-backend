import express from 'express';
import Mustache from 'mustache';
import { marked } from 'marked';
const router = express.Router();
router.post('/', async (req, res) => {
  const { template_id, data={}, format='markdown' } = req.body || {};
  if (!template_id) return res.status(400).json({error:'template_id required'});
  const t = await req.db.collection('templates').findOne({id: template_id});
  if (!t) return res.status(404).json({error:'template not found'});
  const rendered_markdown = Mustache.render(t.body_markdown, data);
  const html_preview = marked.parse(rendered_markdown);
  res.json({ rendered_markdown, html_preview, download_url: null });
});
export default router;