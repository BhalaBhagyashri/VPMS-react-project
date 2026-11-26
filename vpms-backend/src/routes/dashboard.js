import { Router } from 'express';
import { query } from '../config/db.js';
import { asyncHandler } from '../utils/http.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

/** Powers Home.jsx: counts of applications per stage (+ rejected) and a few headline numbers. */
router.get('/summary', asyncHandler(async (req, res) => {
  const scoped = req.user.roleKey === 'contractor';
  const p = scoped ? [req.user.contractorId] : [];
  const f = scoped ? 'WHERE contractor_id = $1' : '';
  const stages = (await query(`SELECT stage, count(*) AS n FROM pass_applications ${f} GROUP BY stage`, p)).rows;
  const byStage = Object.fromEntries(stages.map((s) => [s.stage, s.n]));
  const workers = (await query(`SELECT count(*) AS n FROM workers ${f}`, p)).rows[0].n;
  const activePasses = (await query(`SELECT count(*) AS n FROM e_passes e JOIN workers w ON w.id=e.worker_id WHERE e.status='Active' AND e.valid_till >= CURRENT_DATE ${scoped ? 'AND w.contractor_id = $1' : ''}`, p)).rows[0].n;
  res.json({
    byStage, rejected: byStage[-1] ?? 0, workers, activePasses,
    pendingPOs: !scoped ? (await query(`SELECT count(*) AS n FROM purchase_orders WHERE status='Pending Approval'`)).rows[0].n : undefined,
  });
}));

export default router;
