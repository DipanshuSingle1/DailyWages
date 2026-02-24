import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import { toast } from 'react-hot-toast';
import { Phone, User as UserIcon, Calendar, MapPin, IndianRupee, Tag, Bell, X as CloseIcon, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CustomerDashboard = () => {
    const { user } = useAuth();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showPostModal, setShowPostModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    const [newJob, setNewJob] = useState({ title: '', description: '', location: '', budget: '', date: '', category: '' });
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [applicants, setApplicants] = useState([]);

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

    useEffect(() => {
        fetchMyJobs();
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5001/api/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(res.data);
        } catch (err) {
            console.error('Failed to fetch notifications');
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await axios.patch(`http://localhost:5001/api/notifications/${id}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
        } catch (err) {
            toast.error('Failed to mark as read');
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.patch('http://localhost:5001/api/notifications/read-all', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(notifications.map(n => ({ ...n, isRead: true })));
            toast.success('All marked as read');
        } catch (err) {
            toast.error('Failed to mark all as read');
        }
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const fetchMyJobs = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5001/api/jobs/customer/my-jobs', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setJobs(res.data);
        } catch (err) {
            toast.error('Failed to fetch jobs');
        } finally {
            setLoading(false);
        }
    };

    const handlePostJob = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5001/api/jobs/create', newJob, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Job posted successfully');
            setShowPostModal(false);
            fetchMyJobs();
            setNewJob({ title: '', description: '', location: '', budget: '', date: '', category: '' });
        } catch (err) {
            toast.error('Failed to post job');
        }
    };

    const fetchApplicants = async (jobId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:5001/api/jobs/customer/applicants/${jobId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setApplicants(res.data);
        } catch (err) {
            toast.error('Failed to fetch applicants');
        }
    };

    const handleAcceptWorker = async (jobId, workerId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5001/api/jobs/customer/accept', { jobId, workerId }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Worker accepted successfully');
            setShowDetailsModal(false);
            fetchMyJobs();
        } catch (err) {
            console.error('Accept Worker Error Response:', err.response?.data);
            const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to accept worker';
            toast.error(`Error: ${msg}`);
        }
    };

    const handleViewDetails = (job) => {
        setSelectedJob(job);
        setShowDetailsModal(true);
        if (job.status === 'open') {
            fetchApplicants(job._id);
        }
    };

    return (
        <DashboardLayout role="customer">
            <motion.div
                className="dashboard-content"
                initial="hidden"
                animate="visible"
                variants={containerVariants}
            >
                <div className="content-header">
                    <motion.h1 className="page-title" variants={itemVariants}>Hello, {user?.name || 'Customer'}</motion.h1>
                    <motion.div className="header-actions" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }} variants={itemVariants}>
                        <div style={{ position: 'relative' }}>
                            <motion.button
                                className="btn-small btn-secondary"
                                style={{ padding: '0.6rem', position: 'relative' }}
                                onClick={() => setShowNotifications(!showNotifications)}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Bell size={20} />
                                {unreadCount > 0 && (
                                    <span style={{
                                        position: 'absolute', top: '-5px', right: '-5px',
                                        background: 'var(--accent-error)', color: 'white',
                                        borderRadius: '50%', padding: '2px 6px', fontSize: '10px',
                                        fontWeight: 'bold', border: '2px solid var(--sidebar-bg)'
                                    }}>{unreadCount}</span>
                                )}
                            </motion.button>

                            <AnimatePresence>
                                {showNotifications && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        style={{
                                            position: 'absolute', top: '100%', right: 0, marginTop: '10px',
                                            width: '300px', background: 'var(--sidebar-bg)', borderRadius: '12px',
                                            border: '1px solid var(--border-color)', boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                                            zIndex: 100, maxHeight: '400px', overflowY: 'auto'
                                        }}
                                    >
                                        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <h3 style={{ fontSize: '1rem', margin: 0 }}>Notifications</h3>
                                            {unreadCount > 0 && (
                                                <button
                                                    onClick={handleMarkAllAsRead}
                                                    style={{ background: 'none', border: 'none', color: 'var(--primary-glow)', fontSize: '0.8rem', cursor: 'pointer' }}
                                                >Mark all as read</button>
                                            )}
                                        </div>
                                        {notifications.length === 0 ? (
                                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                                No notifications
                                            </div>
                                        ) : (
                                            notifications.map(n => (
                                                <div
                                                    key={n._id}
                                                    style={{
                                                        padding: '1rem', borderBottom: '1px solid var(--border-color)',
                                                        background: n.isRead ? 'transparent' : 'rgba(74, 144, 226, 0.05)',
                                                        display: 'flex', gap: '0.75rem'
                                                    }}
                                                >
                                                    <div style={{ flex: 1 }}>
                                                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{n.message}</p>
                                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                            {new Date(n.createdAt).toLocaleString()}
                                                        </span>
                                                    </div>
                                                    {!n.isRead && (
                                                        <button
                                                            onClick={() => handleMarkAsRead(n._id)}
                                                            style={{ background: 'none', border: 'none', color: 'var(--primary-glow)', cursor: 'pointer' }}
                                                            title="Mark as read"
                                                        >
                                                            <CheckCircle size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                            ))
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        <motion.button
                            className="btn-small btn-add"
                            onClick={() => setShowPostModal(true)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            + Add New Job
                        </motion.button>
                    </motion.div>
                </div>

                <motion.div className="stats-grid" variants={containerVariants}>
                    <motion.div className="stat-card glass" variants={itemVariants} whileHover={{ y: -5 }}>
                        <div className="stat-label">Total Jobs Posted</div>
                        <div className="stat-value" style={{ color: 'var(--primary-glow)' }}>{jobs.length}</div>
                    </motion.div>
                </motion.div>

                <motion.div className="data-table-container glass" variants={itemVariants}>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Title</th>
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
                                        scale: 1.01,
                                        boxShadow: job.category?.toLowerCase().includes('plumb') ? 'var(--glow-sm)' :
                                            job.category?.toLowerCase().includes('clean') ? 'var(--glow-amber)' :
                                                'var(--glow-emerald)',
                                    }}
                                    style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                                >
                                    <td>
                                        <div style={{ fontWeight: '600' }}>{job.title}</div>
                                        <div style={{
                                            fontSize: '0.7rem',
                                            color: job.category?.toLowerCase().includes('plumb') ? 'var(--vibrant-indigo)' :
                                                job.category?.toLowerCase().includes('clean') ? 'var(--vibrant-amber)' :
                                                    'var(--vibrant-emerald)'
                                        }}>{job.category}</div>
                                    </td>
                                    <td>{job.location}</td>
                                    <td><span style={{ fontWeight: '700', color: 'var(--vibrant-emerald)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}><IndianRupee size={12} /> {job.budget}</span></td>
                                    <td>{new Date(job.date).toLocaleDateString()}</td>
                                    <td>
                                        <motion.button
                                            className="btn-small"
                                            onClick={() => handleViewDetails(job)}
                                            whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.1)' }}
                                            whileTap={{ scale: 0.95 }}
                                            style={{ color: 'var(--primary-glow)', border: '1px solid var(--primary-glow)' }}
                                        >View Details</motion.button>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </motion.div>
            </motion.div>

            <AnimatePresence>
                {showPostModal && (
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                            background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                        }}
                    >
                        <motion.div
                            className="modal-content glass"
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            style={{
                                padding: '2rem', borderRadius: '12px', width: '100%', maxWidth: '500px'
                            }}
                        >
                            <h2 style={{ marginBottom: '1.5rem' }}>Post New Job</h2>
                            <form onSubmit={handlePostJob} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <input
                                    type="text" placeholder="Job Title" className="input-field"
                                    style={{ background: 'var(--bg-color)', padding: '0.75rem', borderRadius: '8px' }}
                                    required onChange={e => setNewJob({ ...newJob, title: e.target.value })}
                                />
                                <textarea
                                    placeholder="Description" className="input-field"
                                    style={{ background: 'var(--bg-color)', padding: '0.75rem', borderRadius: '8px', minHeight: '100px' }}
                                    required onChange={e => setNewJob({ ...newJob, description: e.target.value })}
                                ></textarea>
                                <input
                                    type="text" placeholder="Location" className="input-field"
                                    style={{ background: 'var(--bg-color)', padding: '0.75rem', borderRadius: '8px' }}
                                    required onChange={e => setNewJob({ ...newJob, location: e.target.value })}
                                />
                                <input
                                    type="number" placeholder="Budget" className="input-field"
                                    style={{ background: 'var(--bg-color)', padding: '0.75rem', borderRadius: '8px' }}
                                    required onChange={e => setNewJob({ ...newJob, budget: e.target.value })}
                                />
                                <div className="input-group">
                                    <label className="input-label" style={{ marginBottom: '0.2rem', display: 'block' }}>Service Date</label>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <Calendar size={18} style={{ color: 'var(--vibrant-indigo)' }} />
                                        <input
                                            type="date" className="input-field"
                                            style={{ colorScheme: 'dark' }}
                                            min={new Date().toISOString().split('T')[0]}
                                            required onChange={e => setNewJob({ ...newJob, date: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <input
                                    type="text" placeholder="Working Tag (e.g. Plumbing, Cleaning)" className="input-field"
                                    style={{ background: 'var(--bg-color)', padding: '0.75rem', borderRadius: '8px' }}
                                    required onChange={e => setNewJob({ ...newJob, category: e.target.value })}
                                />
                                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                    <button type="button" className="btn-secondary" style={{ flex: 1, padding: '0.75rem', borderRadius: '8px' }} onClick={() => setShowPostModal(false)}>Cancel</button>
                                    <button type="submit" className="btn-primary" style={{ flex: 1, padding: '0.75rem', borderRadius: '8px' }}>Post Job</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showDetailsModal && selectedJob && (
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                            background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                        }}
                    >
                        <motion.div
                            className="modal-content glass"
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            style={{
                                padding: '2rem', borderRadius: '12px', width: '100%', maxWidth: '600px',
                                boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Job Details</h2>
                                <button onClick={() => setShowDetailsModal(false)}><CloseIcon size={24} /></button>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'block', marginBottom: '0.4rem' }}>Job Title</label>
                                    <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>{selectedJob.title}</p>
                                </div>

                                <div>
                                    <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'block', marginBottom: '0.4rem' }}>Description</label>
                                    <p style={{ whiteSpace: 'pre-wrap', color: 'var(--text-primary)', opacity: 0.9 }}>{selectedJob.description}</p>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'block', marginBottom: '0.4rem' }}>
                                            <MapPin size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Location
                                        </label>
                                        <p>{selectedJob.location}</p>
                                    </div>
                                    <div>
                                        <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'block', marginBottom: '0.4rem' }}>
                                            Budget
                                        </label>
                                        <p style={{ color: 'var(--accent-success)', fontWeight: '600' }}>₹{selectedJob.budget}</p>
                                    </div>
                                </div>

                                <div>
                                    <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'block', marginBottom: '0.4rem' }}>
                                        <Calendar size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Service Date
                                    </label>
                                    <p>{new Date(selectedJob.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                </div>

                                {selectedJob.status === 'open' && (
                                    <div style={{ marginTop: '1rem' }}>
                                        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: 'var(--primary-glow)' }}>
                                            Job Applicants
                                        </h3>
                                        {applicants.length === 0 ? (
                                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                                                No applicants yet.
                                            </p>
                                        ) : (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                                {applicants.map(app => (
                                                    <div key={app._id} style={{
                                                        padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '10px',
                                                        border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                                    }}>
                                                        <div>
                                                            <div style={{ fontWeight: '600', marginBottom: '0.2rem' }}>{app.workerId?.name}</div>
                                                            <div style={{ color: 'var(--primary-glow)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                                <Phone size={14} /> {app.workerId?.phone}
                                                            </div>
                                                        </div>
                                                        <button
                                                            className="btn-small btn-add"
                                                            style={{ padding: '0.5rem 1rem' }}
                                                            onClick={() => handleAcceptWorker(selectedJob._id, app.workerId?._id)}
                                                        >
                                                            Accept
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {selectedJob.acceptedBy && (
                                    <div style={{
                                        marginTop: '1rem', padding: '1.25rem', background: 'rgba(99, 102, 241, 0.1)',
                                        borderRadius: '10px', border: '1px solid rgba(99, 102, 241, 0.2)'
                                    }}>
                                        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: 'var(--primary-glow)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <UserIcon size={18} /> Worker Assigned
                                        </h3>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', width: '80px' }}>Name:</div>
                                                <div style={{ fontWeight: '600' }}>{selectedJob.acceptedBy.name}</div>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', width: '80px' }}>Phone:</div>
                                                <div style={{ color: 'var(--primary-glow)', fontWeight: '700', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <Phone size={16} /> {selectedJob.acceptedBy.phone}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                                <button className="btn-primary" style={{ padding: '0.75rem 2rem', borderRadius: '8px' }} onClick={() => setShowDetailsModal(false)}>Close</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default CustomerDashboard;
