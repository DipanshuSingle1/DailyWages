const mongoose = require('mongoose');
const Job = require('./models/Job');
const Application = require('./models/Application');
const Notification = require('./models/Notification');
const dotenv = require('dotenv');

dotenv.config();

async function reproduceAcceptError() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected.');

        const jobId = '699acd34349d1480ac48a228';
        const workerId = '699acca8349d1480ac48a219';
        const userId = '699acd05349d1480ac48a224';

        console.log(`\nTesting acceptWorker logic for Job: ${jobId}`);
        const job = await Job.findById(jobId);

        if (!job) {
            console.log('Error: Job not found');
            return;
        }

        // Reset status for testing
        job.status = 'open';
        job.postedBy = userId; // Ensure it has a postedBy
        await job.save();
        console.log('Job reset to open.');

        console.log('Updating job status to accepted...');
        job.status = 'accepted';
        job.acceptedBy = workerId;
        await job.save();
        console.log('job.save() SUCCESS');

        console.log('Updating application...');
        await Application.findOneAndUpdate({ jobId, workerId }, { status: 'accepted' });

        console.log('Creating notification...');
        const workerNotification = new Notification({
            recipient: workerId,
            sender: userId,
            jobId: jobId,
            message: `Congratulations! You have been accepted for the job: ${job.title}`
        });
        await workerNotification.save();
        console.log('Notification saved SUCCESS');

        console.log('SUCCESS: All steps completed.');

    } catch (err) {
        console.error('CAUGHT ERROR:', err);
    } finally {
        await mongoose.disconnect();
    }
}

reproduceAcceptError();
