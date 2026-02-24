import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { ArrowLeft, MapPin, Calendar, IndianRupee, User, Phone } from 'lucide-react';
import { motion } from 'framer-motion';

const JobDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);

    const containerVariants = {
        hidden: { opacity: 0, scale: 0.95 },
        visible: {
            opacity: 1,
            scale: 1,
            transition: { duration: 0.4, ease: "easeOut", staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 }
    };

    useEffect(() => {
        fetchJob();
    }, [id]);

    const fetchJob = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:5001/api/jobs/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setJob(res.data);
        } catch (err) {
            toast.error('Job not found');
            navigate('/');
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`http://localhost:5001/api/jobs/${id}/apply`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Applied successfully');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to apply');
        }
    };

    if (loading) return <div className="auth-page">Loading...</div>;

    return (
        <motion.div
            className="auth-page"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <div className="container" style={{ maxWidth: '800px', padding: '2rem 0' }}>
                <button onClick={() => navigate(-1)} className="nav-link" style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ArrowLeft size={20} /> Back
                </button>

                <div className="stat-card glass" style={{ padding: '2rem' }}>
                    <motion.div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }} variants={itemVariants}>
                        <h1 className="auth-title" style={{ fontSize: '2.5rem', margin: 0 }}>{job.title}</h1>
                        <span className={`status-chip status-${job.status}`}>{job.status}</span>
                    </motion.div>

                    <motion.div variants={itemVariants}>
                        <p style={{ color: 'var(--text-primary)', fontSize: '1.125rem', marginBottom: '2rem', lineHeight: '1.6', opacity: 0.9 }}>
                            {job.description}
                        </p>
                    </motion.div>

                    <motion.div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }} variants={itemVariants}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <MapPin className="text-secondary" />
                            <span>{job.location}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <IndianRupee className="text-secondary" size={20} />
                            <span style={{ fontWeight: '700', fontSize: '1.1rem' }}>{job.budget}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <Calendar className="text-secondary" />
                            <span>{new Date(job.date).toLocaleDateString()}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <User className="text-secondary" />
                            <span>Posted by {job.postedBy?.name}</span>
                        </div>
                    </motion.div>

                    {(user?.role === 'worker' || (user?._id === job.postedBy?._id)) && (
                        <motion.div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }} variants={itemVariants}>
                            <Phone className="text-secondary" />
                            <span>Contact: <strong>{job.postedBy?.phone}</strong></span>
                        </motion.div>
                    )}

                    {user?.role === 'worker' && job.status === 'open' && (
                        <motion.button
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                            onClick={handleApply}
                            variants={itemVariants}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >Apply for this Job</motion.button>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default JobDetails;
