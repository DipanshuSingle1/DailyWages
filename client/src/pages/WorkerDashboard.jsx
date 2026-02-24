import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import { toast } from 'react-hot-toast';
import { Search, MapPin, X, IndianRupee, Calendar, Info, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const WorkerDashboard = () => {
    const { user } = useAuth();
    const [jobs, setJobs] = useState([]);
    const [acceptedJobs, setAcceptedJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [myApplications, setMyApplications] = useState([]);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };
    const [filters, setFilters] = useState({
        search: '', location: '', category: '',
        minBudget: '', maxBudget: '', date: ''
    });

    useEffect(() => {
        fetchJobs();
        fetchAcceptedJobs();
        fetchMyApplications();
    }, []);

    const fetchJobs = async (activeFilters = filters) => {
        try {
            const { search, location, category, minBudget, maxBudget, date } = activeFilters;
            const queryParams = new URLSearchParams({
                search, location, category, minBudget, maxBudget, date
            }).toString();
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:5001/api/jobs?${queryParams}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setJobs(res.data);
        } catch (err) {
            toast.error('Failed to fetch jobs');
        } finally {
            setLoading(false);
        }
    };

    const fetchAcceptedJobs = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5001/api/jobs/worker/accepted-jobs', {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Accepted Jobs:', res.data);
            setAcceptedJobs(res.data);
        } catch (err) {
            console.error('Error fetching accepted jobs:', err);
        }
    };

    const fetchMyApplications = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5001/api/jobs/worker/my-applications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMyApplications(res.data);
        } catch (err) { }
    };

    const handleApply = async (jobId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`http://localhost:5001/api/jobs/${jobId}/apply`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Applied successfully');
            setShowDetailsModal(false);
            fetchMyApplications();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to apply');
        }
    };

    const handleViewDetails = (job) => {
        setSelectedJob(job);
        setShowDetailsModal(true);
    };

    return (
        <DashboardLayout role="worker">
            <motion.div
                className="dashboard-content"
                initial="hidden"
                animate="visible"
                variants={containerVariants}
            >
                <div className="content-header">
                    <motion.h1 className="page-title" variants={itemVariants}>Hello, {user?.name || 'Worker'}</motion.h1>
                    <motion.div className="header-actions" variants={itemVariants}>
                        <motion.button
                            className={`btn-small ${showFilters ? 'btn-secondary' : 'btn-add'}`}
                            onClick={() => setShowFilters(!showFilters)}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            {showFilters ? <X size={16} /> : <Search size={16} />}
                            {showFilters ? 'Hide Filters' : 'Advanced Filters'}
                        </motion.button>
                    </motion.div>
                </div>

                <motion.div className="stats-grid" variants={containerVariants}>
                    <motion.div className="stat-card glass" variants={itemVariants} whileHover={{ y: -5 }}>
                        <div className="stat-label">Available Jobs</div>
                        <div className="stat-value" style={{ color: 'var(--primary-glow)' }}>{jobs.length}</div>
                    </motion.div>
                    <motion.div className="stat-card glass" variants={itemVariants} whileHover={{ y: -5 }}>
                        <div className="stat-label">My Applications</div>
                        <div className="stat-value" style={{ color: 'var(--vibrant-indigo)' }}>{myApplications.length}</div>
                    </motion.div>
                    <motion.div className="stat-card glass" variants={itemVariants} whileHover={{ y: -5 }}>
                        <div className="stat-label">Accepted Jobs</div>
                        <div className="stat-value" style={{ color: 'var(--accent-success)' }}>{acceptedJobs.length}</div>
                    </motion.div>
                </motion.div>

                <motion.div className="search-container" style={{ marginBottom: '1.5rem', position: 'relative' }} variants={itemVariants}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input
                        type="text" placeholder="Search by job title..." className="input-field"
                        style={{ width: '100%', padding: '0.85rem 1rem 0.85rem 2.8rem', background: 'var(--sidebar-bg)', borderRadius: '10px', border: '1px solid var(--border-color)' }}
                        onChange={e => {
                            setFilters({ ...filters, search: e.target.value });
                        }}
                        onKeyPress={e => e.key === 'Enter' && fetchJobs()}
                    />
                </motion.div>

                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            className="filters-container"
                            style={{
                                display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem', background: 'var(--sidebar-bg)',
                                padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)',
                                overflow: 'hidden'
                            }}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                                <div style={{ position: 'relative' }}>
                                    <MapPin size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                    <input
                                        type="text" placeholder="Location..." className="input-field"
                                        style={{ width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.5rem', background: 'var(--bg-color)', borderRadius: '8px' }}
                                        value={filters.location}
                                        onChange={e => setFilters({ ...filters, location: e.target.value })}
                                    />
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="text" placeholder="Working Tag (Category)..." className="input-field"
                                        style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-color)', borderRadius: '8px' }}
                                        value={filters.category}
                                        onChange={e => setFilters({ ...filters, category: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', alignItems: 'center' }}>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <input
                                        type="number" placeholder="Min Budget" className="input-field"
                                        style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-color)', borderRadius: '8px' }}
                                        value={filters.minBudget}
                                        onChange={e => setFilters({ ...filters, minBudget: e.target.value })}
                                    />
                                    <span>-</span>
                                    <input
                                        type="number" placeholder="Max Budget" className="input-field"
                                        style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-color)', borderRadius: '8px' }}
                                        value={filters.maxBudget}
                                        onChange={e => setFilters({ ...filters, maxBudget: e.target.value })}
                                    />
                                </div>
                                <input
                                    type="date" className="input-field"
                                    style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-color)', borderRadius: '8px' }}
                                    value={filters.date}
                                    onChange={e => setFilters({ ...filters, date: e.target.value })}
                                />
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button className="btn-secondary" style={{ flex: 1, padding: '0.75rem', borderRadius: '8px' }} onClick={() => {
                                        const emptyFilters = { search: '', location: '', category: '', minBudget: '', maxBudget: '', date: '' };
                                        setFilters(emptyFilters);
                                        fetchJobs(emptyFilters);
                                    }}>Reset</button>
                                    <button className="btn-primary" style={{ flex: 2, padding: '0.75rem', borderRadius: '8px' }} onClick={() => {
                                        fetchJobs();
                                        setShowFilters(false);
                                    }}>Apply</button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.h2 style={{ marginBottom: '1rem' }} variants={itemVariants}>Available Jobs</motion.h2>
                <motion.div className="data-table-container glass" variants={itemVariants}>
                    {jobs.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', background: 'var(--sidebar-bg)', borderRadius: '12px' }}>
                            <Search size={48} style={{ color: 'var(--text-secondary)', marginBottom: '1rem', opacity: 0.5 }} />
                            <h3 style={{ color: 'var(--text-primary)' }}>No jobs found</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your filters to find more opportunities.</p>
                            <button className="btn-small btn-secondary" style={{ marginTop: '1rem' }} onClick={() => {
                                const emptyFilters = { search: '', location: '', category: '', minBudget: '', maxBudget: '', date: '' };
                                setFilters(emptyFilters);
                                fetchJobs(emptyFilters);
                            }}>Clear All Filters</button>
                        </div>
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Posted By</th>
                                    <th>Location</th>
                                    <th>Budget</th>
                                    <th>Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {jobs.map((job, idx) => (
                                    <motion.tr
                                        key={job._id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05, type: "spring", stiffness: 100 }}
                                        whileHover={{
                                            backgroundColor: 'rgba(255, 255, 255, 0.02)',
                                            boxShadow: job.category?.toLowerCase().includes('plumb') ? 'var(--glow-sm)' :
                                                job.category?.toLowerCase().includes('clean') ? 'var(--glow-amber)' :
                                                    'var(--glow-emerald)',
                                            scale: 1.01
                                        }}
                                        style={{ cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
                                    >
                                        <td>
                                            <div style={{ fontWeight: '600' }}>{job.title}</div>
                                            <div style={{
                                                fontSize: '0.7rem',
                                                marginTop: '0.3rem',
                                                display: 'inline-block',
                                                padding: '0.1rem 0.5rem',
                                                borderRadius: '4px',
                                                fontWeight: '700',
                                                textTransform: 'uppercase',
                                                background: job.category?.toLowerCase().includes('plumb') ? 'rgba(99, 102, 241, 0.1)' :
                                                    job.category?.toLowerCase().includes('clean') ? 'rgba(245, 158, 11, 0.1)' :
                                                        'rgba(16, 185, 129, 0.1)',
                                                color: job.category?.toLowerCase().includes('plumb') ? 'var(--vibrant-indigo)' :
                                                    job.category?.toLowerCase().includes('clean') ? 'var(--vibrant-amber)' :
                                                        'var(--vibrant-emerald)',
                                                border: `1px solid ${job.category?.toLowerCase().includes('plumb') ? 'rgba(99, 102, 241, 0.2)' :
                                                    job.category?.toLowerCase().includes('clean') ? 'rgba(245, 158, 11, 0.2)' :
                                                        'rgba(16, 185, 129, 0.2)'}`
                                            }}>
                                                {job.category}
                                            </div>
                                        </td>
                                        <td>
                                            {job.postedBy?.name || 'Customer'}
                                        </td>
                                        <td>{job.location}</td>
                                        <td>
                                            <span style={{ color: 'var(--vibrant-emerald)', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                                <IndianRupee size={12} /> {job.budget}
                                            </span>
                                        </td>
                                        <td>{new Date(job.date).toLocaleDateString()}</td>
                                        <td style={{ display: 'flex', gap: '0.75rem' }}>
                                            <motion.button
                                                className="btn-small"
                                                onClick={() => handleViewDetails(job)}
                                                whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.05)' }}
                                                whileTap={{ scale: 0.95 }}
                                                style={{ border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
                                            >
                                                Details
                                            </motion.button>
                                            <motion.button
                                                className="btn-small btn-add"
                                                onClick={() => handleApply(job._id)}
                                                disabled={myApplications.some(app => app.jobId?._id === job._id)}
                                                whileHover={myApplications.some(app => app.jobId?._id === job._id) ? {} : { scale: 1.1, boxShadow: 'var(--glow-md)' }}
                                                whileTap={myApplications.some(app => app.jobId?._id === job._id) ? {} : { scale: 0.95 }}
                                                style={{
                                                    flex: 1,
                                                    opacity: myApplications.some(app => app.jobId?._id === job._id) ? 0.6 : 1,
                                                    cursor: myApplications.some(app => app.jobId?._id === job._id) ? 'not-allowed' : 'pointer',
                                                    background: myApplications.some(app => app.jobId?._id === job._id) ? 'var(--border-color)' :
                                                        job.category?.toLowerCase().includes('plumb') ? 'linear-gradient(135deg, var(--vibrant-indigo), var(--vibrant-cyan))' :
                                                            job.category?.toLowerCase().includes('clean') ? 'linear-gradient(135deg, var(--vibrant-amber), var(--vibrant-rose))' :
                                                                'linear-gradient(135deg, var(--vibrant-emerald), var(--vibrant-lime))'
                                                }}
                                            >
                                                {myApplications.some(app => app.jobId?._id === job._id) ? 'Applied' : 'Apply Now'}
                                            </motion.button>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </motion.div>

                {acceptedJobs.length > 0 && (
                    <motion.div style={{ marginTop: '3rem' }} variants={itemVariants}>
                        <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <CheckCircle size={24} style={{ color: 'var(--vibrant-emerald)' }} />
                            Your Accepted Jobs
                        </h2>
                        <motion.div className="data-table-container glass">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Customer</th>
                                        <th>Location</th>
                                        <th>Budget</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {acceptedJobs.map((job, idx) => (
                                        <motion.tr
                                            key={job._id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            style={{ borderLeft: '4px solid var(--vibrant-emerald)' }}
                                        >
                                            <td><div style={{ fontWeight: '700' }}>{job.title}</div></td>
                                            <td>{job.postedBy?.name || 'Customer'}</td>
                                            <td>{job.location}</td>
                                            <td><span style={{ color: 'var(--vibrant-emerald)', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.2rem' }}><IndianRupee size={14} /> {job.budget}</span></td>
                                            <td>{new Date(job.date).toLocaleDateString()}</td>
                                            <td>
                                                <span className="status-chip status-accepted" style={{ background: 'var(--vibrant-emerald)', color: 'white', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '800' }}>
                                                    ACCEPTED
                                                </span>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </motion.div>
                    </motion.div>
                )}
            </motion.div>

            <AnimatePresence>
                {showDetailsModal && selectedJob && (
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
                            padding: '1.5rem'
                        }}
                        onClick={() => setShowDetailsModal(false)}
                    >
                        <motion.div
                            className="modal-content glass"
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            style={{
                                padding: '2.5rem', borderRadius: '24px', width: '100%', maxWidth: '600px',
                                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                                border: '1px solid var(--border-color)',
                                position: 'relative',
                                background: 'rgba(23, 23, 37, 0.7)'
                            }}
                            onClick={e => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setShowDetailsModal(false)}
                                style={{
                                    position: 'absolute', top: '1.5rem', right: '1.5rem',
                                    background: 'rgba(255,255,255,0.05)', border: 'none', color: 'var(--text-secondary)',
                                    padding: '0.5rem', borderRadius: '50%', cursor: 'pointer', display: 'flex'
                                }}
                            >
                                <X size={20} />
                            </button>

                            <div style={{ marginBottom: '2rem' }}>
                                <span style={{
                                    padding: '0.4rem 1rem', borderRadius: '30px', fontSize: '0.75rem', fontWeight: '800',
                                    textTransform: 'uppercase', letterSpacing: '0.05em',
                                    background: selectedJob.category?.toLowerCase().includes('plumb') ? 'rgba(99, 102, 241, 0.15)' :
                                        selectedJob.category?.toLowerCase().includes('clean') ? 'rgba(245, 158, 11, 0.15)' :
                                            'rgba(16, 185, 129, 0.15)',
                                    color: selectedJob.category?.toLowerCase().includes('plumb') ? 'var(--vibrant-indigo)' :
                                        selectedJob.category?.toLowerCase().includes('clean') ? 'var(--vibrant-amber)' :
                                            'var(--vibrant-emerald)',
                                    border: `1px solid currentColor`
                                }}>
                                    {selectedJob.category}
                                </span>
                                <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginTop: '1rem', letterSpacing: '-0.02em', color: '#fff' }}>
                                    {selectedJob.title}
                                </h2>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <MapPin size={16} /> {selectedJob.location}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <Calendar size={16} /> {new Date(selectedJob.date).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginBottom: '2.5rem' }}>
                                <label style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '0.75rem' }}>
                                    About this job
                                </label>
                                <p style={{ fontSize: '1.1rem', lineHeight: '1.7', color: 'var(--text-primary)', opacity: 0.9 }}>
                                    {selectedJob.description}
                                </p>
                            </div>

                            <div style={{
                                display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', padding: '1.5rem',
                                background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid var(--border-color)',
                                marginBottom: '2.5rem'
                            }}>
                                <div>
                                    <label style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', textTransform: 'uppercase', display: 'block', marginBottom: '0.4rem' }}>Offered Budget</label>
                                    <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--vibrant-emerald)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                        <IndianRupee size={20} /> {selectedJob.budget}
                                    </div>
                                </div>
                                <div>
                                    <label style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', textTransform: 'uppercase', display: 'block', marginBottom: '0.4rem' }}>Posted By</label>
                                    <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{selectedJob.postedBy?.name || 'Customer'}</div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    className="btn-secondary"
                                    style={{ flex: 1, padding: '1rem', borderRadius: '16px', fontWeight: '700' }}
                                    onClick={() => setShowDetailsModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn-primary"
                                    disabled={myApplications.some(app => app.jobId?._id === selectedJob._id)}
                                    style={{
                                        flex: 2, padding: '1.25rem', borderRadius: '16px', fontWeight: '800', fontSize: '1.1rem',
                                        opacity: myApplications.some(app => app.jobId?._id === selectedJob._id) ? 0.6 : 1,
                                        cursor: myApplications.some(app => app.jobId?._id === selectedJob._id) ? 'not-allowed' : 'pointer',
                                        background: myApplications.some(app => app.jobId?._id === selectedJob._id) ? 'var(--border-color)' :
                                            selectedJob.category?.toLowerCase().includes('plumb') ? 'linear-gradient(135deg, var(--vibrant-indigo), var(--vibrant-cyan))' :
                                                selectedJob.category?.toLowerCase().includes('clean') ? 'linear-gradient(135deg, var(--vibrant-amber), var(--vibrant-rose))' :
                                                    'linear-gradient(135deg, var(--vibrant-emerald), var(--vibrant-lime))',
                                        boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
                                    }}
                                    onClick={() => handleApply(selectedJob._id)}
                                >
                                    {myApplications.some(app => app.jobId?._id === selectedJob._id) ? 'Already Applied' : 'Confirm Application'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default WorkerDashboard;
