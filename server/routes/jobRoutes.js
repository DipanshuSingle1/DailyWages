const express = require('express');
const {
    createJob, getAllJobs, getJobById, applyToJob,
    getCustomerJobs, getJobApplicants, acceptWorker, getWorkerJobs,
    getWorkerApplications, getAllCustomerApplicants
} = require('../controllers/jobController');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, getAllJobs);
router.get('/:id', auth, getJobById);
router.post('/create', auth, authorize(['customer']), createJob);
router.post('/:id/apply', auth, authorize(['worker']), applyToJob);
router.get('/customer/my-jobs', auth, authorize(['customer']), getCustomerJobs);
router.get('/customer/applicants/:id', auth, authorize(['customer']), getJobApplicants);
router.post('/customer/accept', auth, authorize(['customer']), acceptWorker);
router.get('/worker/accepted-jobs', auth, authorize(['worker']), getWorkerJobs);
router.get('/worker/my-applications', auth, authorize(['worker']), getWorkerApplications);
router.get('/customer/all-applicants', auth, authorize(['customer']), getAllCustomerApplicants);

module.exports = router;
