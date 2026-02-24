const mongoose = require('mongoose');
const Job = require('./models/Job');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

async function cleanupData() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected.');

        // 1. Find jobs with missing postedBy
        const brokenJobs = await Job.find({ postedBy: { $exists: false } });
        console.log(`Found ${brokenJobs.length} jobs with missing postedBy field.`);

        if (brokenJobs.length > 0) {
            // Find a default customer to assign these to, or just delete them?
            // Safer to just delete them if they don't have an owner, as they are likely test data.
            console.log('Removing broken jobs...');
            await Job.deleteMany({ postedBy: { $exists: false } });
            console.log('Broken jobs removed.');
        }

        // 2. Find jobs with invalid postedBy references
        const allJobs = await Job.find().populate('postedBy');
        const invalidJobIds = allJobs.filter(j => !j.postedBy).map(j => j._id);

        if (invalidJobIds.length > 0) {
            console.log(`Found ${invalidJobIds.length} jobs with invalid user references.`);
            await Job.deleteMany({ _id: { $in: invalidJobIds } });
            console.log('Invalid jobs removed.');
        }

        console.log('Data cleanup complete.');

    } catch (err) {
        console.error('Cleanup failed:', err);
    } finally {
        await mongoose.disconnect();
    }
}

cleanupData();
