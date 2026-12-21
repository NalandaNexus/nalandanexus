import { Router } from 'express';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { couponCall } from '../services/studentCourseBridge.service.js';
import { recordAuditLog } from '../services/auditLog.service.js';

const router = Router();
router.use(authenticate, requirePermission('courses.manage'));
const base = req => '/api/internal/nexus-quests/' + encodeURIComponent(req.params.slug);
router.get('/:slug', catchAsync(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const result = await couponCall(base(req), { method: 'GET' });
  sendSuccess(res, { data: result.data });
}));
router.put('/:slug/:moduleId', catchAsync(async (req, res) => {
  const result = await couponCall(base(req) + '/' + encodeURIComponent(req.params.moduleId), {
    method: 'PUT', body: JSON.stringify(req.body),
  });
  await recordAuditLog({ actor: req.admin, action: 'course.nexus_quest.saved', entityType: 'Course',
    entityId: req.params.slug, metadata: { moduleId: req.params.moduleId, status: result.data?.status }, req });
  sendSuccess(res, { data: result.data });
}));
export default router;
