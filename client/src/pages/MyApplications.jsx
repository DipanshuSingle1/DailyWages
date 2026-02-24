import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import { toast } from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Clock, CheckCircle, XCircle, Phone, MapPin, Briefcase, ChevronRight, MessageSquare, Calendar, IndianRupee } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MyApplications = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAcceptedView = location.pathname.includes('accepted-jobs');
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1, delayChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
    };

    useEffect(() => {
        fetchData();
    }, [location.pathname, user?.role, user?._id]);

    const fetchData = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            let endpoint = '';

            if (user.role === 'worker') {
                endpoint = isAcceptedView
                    ? 'http://localhost:5001/api/jobs/worker/accepted-jobs'
                    : 'http://localhost:5001/api/jobs/worker/my-applications';
            } else {
                endpoint = 'http://localhost:5001/api/jobs/customer/my-jobs';
            }

            const res = await axios.get(endpoint, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!Array.isArray(res.data)) {
                setItems([]);
                return;
            }

            let normalizedData = [];
            if (user.role === 'worker') {
                if (isAcceptedView) {
                    normalizedData = res.data.map(job => ({
                        _id: job._id,
                        jobContent: job,
                        status: 'accepted',
                        counterpart: job.postedBy,
                        date: job.createdAt
                    }));
                } else {
                    normalizedData = res.data.map(app => ({
                        _id: app._id,
                        jobContent: app.jobId,
                        status: app.status,
                        counterpart: app.jobId?.postedBy,
                        date: app.createdAt
                    }));
                }
            } else {
                let jobs = res.data;
                if (isAcceptedView) {
                    jobs = jobs.filter(job => job.status === 'accepted' || job.acceptedBy);
                }
                normalizedData = jobs.map(job => ({
                    _id: job._id,
                    jobContent: job,
                    status: job.status || (job.acceptedBy ? 'accepted' : 'open'),
                    counterpart: job.acceptedBy,
                    date: job.createdAt
                }));
            }

            setItems(normalizedData);
        } catch (err) {
            console.error('Fetch error:', err);
            toast.error('Failed to fetch data');
            setItems([]);
        } finally {
            setLoading(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'rejected': return {
                bg: 'rgba(244, 63, 94, 0.2)',
                text: '#ff4d6d',
                label: 'Not Accepted',
                icon: <XCircle size={14} />,
                glow: '0 0 15px rgba(244, 63, 94, 0.3)'
            };
            case 'accepted': return {
                bg: 'rgba(16, 185, 129, 0.2)',
                text: '#10b981',
                label: 'Accepted',
                icon: <CheckCircle size={14} />,
                glow: '0 0 15px rgba(16, 185, 129, 0.3)'
            };
            case 'pending': return {
                bg: 'rgba(245, 158, 11, 0.2)',
                text: '#fbbf24',
                label: 'Pending',
                icon: <Clock size={14} />,
                glow: '0 0 15px rgba(245, 158, 11, 0.3)'
            };
            default: return { bg: 'rgba(255,255,255,0.05)', text: 'var(--text-secondary)', icon: null };
        }
    };

    return (
        <DashboardLayout role={user?.role || 'worker'}>
            <div className="dashboard-content">
                <div className="content-header" style={{ marginBottom: '2.5rem' }}>
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="page-title text-gradient-vibrant" style={{ fontSize: '2.5rem', fontWeight: '800' }}>
                            {isAcceptedView ? 'Accepted Jobs' : 'My Applications'}
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                            {isAcceptedView ? 'Active assignments you have been selected for.' : 'Tracking your sent proposals and their response status.'}
                        </p>
                    </motion.div>
                </div>

                <AnimatePresence mode="wait">
                    {loading ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="loading-container"
                        >
                            <div className="spinner"></div>
                            <p style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Fetching your records...</p>
                        </motion.div>
                    ) : items.length === 0 ? (
                        <motion.div
                            key="empty"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="empty-state"
                        >
                            <div style={{
                                width: '80px', height: '80px', background: 'rgba(99,102,241,0.1)',
                                borderRadius: '24px', display: 'flex', alignItems: 'center',
                                justifyContent: 'center', margin: '0 auto'
                            }}>
                                <Briefcase size={40} style={{ color: 'var(--vibrant-indigo)', opacity: 0.8 }} />
                            </div>
                            <h3>{isAcceptedView ? 'No assignments found' : 'No applications found'}</h3>
                            <p>
                                {isAcceptedView ? 'Once a client accepts your proposal, it will appear here.' : 'You haven\'t applied to any jobs yet.'}
                            </p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="btn-small btn-add"
                                style={{ padding: '0.75rem 2rem' }}
                                onClick={() => window.location.href = '/worker-dashboard'}
                            >
                                Browse Jobs
                            </motion.button>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="content"
                            className="data-table-container glass"
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            style={{ borderRadius: '24px', border: '1px solid var(--border-color)', overflow: 'hidden' }}
                        >
                            <table className="data-table">
                                <thead style={{ background: 'rgba(255,255,255,0.02)' }}>
                                    <tr>
                                        <th style={{ padding: '1.5rem', color: 'var(--text-secondary)' }}>Project & Location</th>
                                        <th style={{ color: 'var(--text-secondary)' }}>Status</th>
                                        <th style={{ color: 'var(--text-secondary)' }}>Budget</th>
                                        <th style={{ color: 'var(--text-secondary)' }}>{user?.role === 'customer' ? 'Worker' : 'Customer Info'}</th>
                                        <th style={{ textAlign: 'right', paddingRight: '1.5rem', color: 'var(--text-secondary)' }}>Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((item) => {
                                        const statusStyle = getStatusStyle(item.status);
                                        const job = item.jobContent;
                                        const counterpart = item.counterpart;

                                        return (
                                            <motion.tr
                                                key={item._id}
                                                variants={itemVariants}
                                                whileHover={{ background: 'rgba(255,255,255,0.03)' }}
                                                style={{ borderBottom: '1px solid var(--border-color)' }}
                                            >
                                                <td style={{ padding: '1.5rem' }}>
                                                    <div style={{ fontWeight: '700', fontSize: '1.1rem', color: '#fff' }}>{job?.title || 'Unknown Job'}</div>
                                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.3rem' }}>
                                                        <MapPin size={12} style={{ color: 'var(--vibrant-cyan)' }} /> {job?.location || 'Remote'}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="status-chip" style={{
                                                        background: statusStyle.bg,
                                                        color: statusStyle.text,
                                                        border: `1px solid ${statusStyle.text}`,
                                                        fontWeight: '700',
                                                        textTransform: 'uppercase',
                                                        fontSize: '0.75rem'
                                                    }}>
                                                        {statusStyle.icon}
                                                        {statusStyle.label || item.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ color: 'var(--vibrant-emerald)', fontWeight: '800', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                                        <IndianRupee size={14} /> {job?.budget || 0}
                                                    </div>
                                                </td>
                                                <td>
                                                    {item.status === 'accepted' ? (
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                                            <div style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
                                                                <MessageSquare size={14} style={{ color: 'var(--vibrant-indigo)' }} /> {counterpart?.name || 'Assigned'}
                                                            </div>
                                                            <div style={{ fontSize: '0.85rem', color: 'var(--vibrant-indigo)', fontWeight: '700' }}>
                                                                <Phone size={12} style={{ display: 'inline', marginRight: '4px' }} /> {counterpart?.phone || 'Hidden'}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                            <Calendar size={14} />
                                                            {new Date(item.date).toLocaleDateString()}
                                                        </div>
                                                    )}
                                                </td>
                                                <td style={{ textAlign: 'right', paddingRight: '1.5rem' }}>
                                                    <motion.button
                                                        whileHover={{ x: 5, scale: 1.1, color: 'var(--vibrant-indigo)' }}
                                                        whileTap={{ scale: 0.9 }}
                                                        onClick={() => navigate(`/job/${job?._id}`)}
                                                        style={{ color: 'var(--text-secondary)', opacity: 0.8 }}
                                                    >
                                                        <ChevronRight size={24} />
                                                    </motion.button>
                                                </td>
                                            </motion.tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </DashboardLayout>
    );
};

export default MyApplications;
