const mongoose = require('mongoose');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Notification = require('../models/Notification');

const createJob = async (req, res) => {
    try {
        const { title, description, location, budget, date, category } = req.body;
        const job = new Job({
            title, description, location, budget, date, category,
            postedBy: req.user.id
        });
        await job.save();
        res.status(201).json(job);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

const getAllJobs = async (req, res) => {
    try {
        const { location, search, category, minBudget, maxBudget, date } = req.query;
        let query = { status: 'open' };

        if (location) query.location = { $regex: location, $options: 'i' };
        if (search) query.title = { $regex: search, $options: 'i' };
        if (category) query.category = { $regex: category, $options: 'i' };

        if (minBudget || maxBudget) {
            query.budget = {};
            if (minBudget) query.budget.$gte = Number(minBudget);
            if (maxBudget) query.budget.$lte = Number(maxBudget);
        }

        if (date) {
            // Filter for jobs on or after the specified date
            const filterDate = new Date(date);
            query.date = { $gte: filterDate };
        }

        const jobs = await Job.find(query).populate('postedBy', 'name phone');
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

const getJobById = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate('postedBy', 'name phone email');
        if (!job) return res.status(404).json({ message: 'Job not found' });
        res.json(job);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

const applyToJob = async (req, res) => {
    try {
        const jobId = req.params.id;
        const workerId = req.user.id;

        let application = await Application.findOne({ jobId, workerId });
        if (application) return res.status(400).json({ message: 'Already applied' });

        application = new Application({ jobId, workerId });
        await application.save();

        // Create notification for customer
        const job = await Job.findById(jobId);
        if (job) {
            const worker = await mongoose.model('User').findById(workerId);
            const workerName = worker ? worker.name : 'A worker';
            const notification = new Notification({
                recipient: job.postedBy,
                sender: workerId,
                jobId: jobId,
                message: `${workerName} has applied for your job: ${job.title}`
            });
            await notification.save();
        }

        res.status(201).json({ message: 'Applied successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

const getCustomerJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ postedBy: req.user.id }).populate('acceptedBy', 'name phone');
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

const getJobApplicants = async (req, res) => {
    try {
        const applicants = await Application.find({ jobId: req.params.id }).populate('workerId', 'name skills phone location');
        res.json(applicants);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

const acceptWorker = async (req, res) => {
    try {
        const { jobId, workerId } = req.body;

        if (!jobId || !workerId) {
            return res.status(400).json({ message: 'Missing jobId or workerId' });
        }

        if (!mongoose.Types.ObjectId.isValid(jobId) || !mongoose.Types.ObjectId.isValid(workerId)) {
            return res.status(400).json({ message: 'Invalid jobId or workerId format' });
        }

        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (!job.postedBy) {
            return res.status(400).json({ message: 'Job data is corrupted: missing owner information. Please delete this job and create a new one.' });
        }

        if (job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Unauthorized: You did not post this job.' });
        }

        if (job.status !== 'open') {
            return res.status(400).json({ message: `Job is already ${job.status}` });
        }

        job.status = 'accepted';
        job.acceptedBy = workerId;
        await job.save();

        await Application.findOneAndUpdate({ jobId, workerId }, { status: 'accepted' });
        // Reject other applications
        await Application.updateMany({ jobId, workerId: { $ne: workerId } }, { status: 'rejected' });

        // Create notification for accepted worker
        try {
            const workerNotification = new Notification({
                recipient: workerId,
                sender: req.user.id,
                jobId: jobId,
                message: `Congratulations! You have been accepted for the job: ${job.title}`
            });
            await workerNotification.save();
            console.log('Worker notification saved successfully');
        } catch (notifyErr) {
            console.error('Failed to send worker notification:', notifyErr);
            // We don't fail the whole request just because notification failed
        }

        res.json({ message: 'Worker accepted successfully' });
    } catch (err) {
        console.error('Accept Worker Error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const getWorkerJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ acceptedBy: req.user.id }).populate('postedBy', 'name phone');
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

const getWorkerApplications = async (req, res) => {
    try {
        const applications = await Application.find({ workerId: req.user.id })
            .populate({
                path: 'jobId',
                populate: { path: 'postedBy', select: 'name phone' }
            });
        res.json(applications);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

const getAllCustomerApplicants = async (req, res) => {
    try {
        const jobs = await Job.find({ postedBy: req.user.id });
        const jobIds = jobs.map(j => j._id);
        const applicants = await Application.find({ jobId: { $in: jobIds } })
            .populate('workerId', 'name skills phone location')
            .populate('jobId', 'title location budget');
        res.json(applicants);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    createJob, getAllJobs, getJobById, applyToJob,
    getCustomerJobs, getJobApplicants, acceptWorker, getWorkerJobs,
    getWorkerApplications, getAllCustomerApplicants
};
