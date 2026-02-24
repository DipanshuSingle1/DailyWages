import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import { motion } from 'framer-motion';

const Profile = () => {
    const { user, loading, updateProfile } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        location: '',
        skills: '',
        experience: ''
    });

    // Reactive sync when user data is fetched/loaded
    React.useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                location: user.location || '',
                skills: user.skills?.join(', ') || '',
                experience: user.experience || ''
            });
        }
    }, [user]);

    if (loading && !user) {
        return (
            <DashboardLayout role={user?.role}>
                <div className="dashboard-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
                    <div className="loading-spinner">Loading Profile Details...</div>
                </div>
            </DashboardLayout>
        );
    }

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await updateProfile(formData);
            toast.success('Profile updated successfully!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update profile');
        }
    };

    return (
        <DashboardLayout role={user?.role}>
            <motion.div
                className="dashboard-content"
                initial="hidden"
                animate="visible"
                variants={containerVariants}
            >
                <div className="content-header">
                    <motion.h1 className="page-title text-gradient-vibrant" variants={itemVariants}>My Profile</motion.h1>
                </div>

                <motion.div className="stat-card glass" style={{ maxWidth: '600px', borderColor: 'var(--vibrant-indigo)', boxShadow: 'var(--glow-md)' }} variants={itemVariants}>
                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label className="input-label">Full Name</label>
                            <input
                                type="text" name="name" className="input-field"
                                value={formData.name} onChange={handleChange}
                            />
                        </div>

                        <div className="input-group" style={{ opacity: 0.7 }}>
                            <label className="input-label">Email Address (Login Credential)</label>
                            <input
                                type="email" name="email" className="input-field"
                                value={formData.email} readOnly
                            />
                        </div>

                        <div className="form-row">
                            <div className="input-group">
                                <label className="input-label">Phone Number</label>
                                <input
                                    type="text" name="phone" className="input-field"
                                    value={formData.phone} onChange={handleChange}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Location</label>
                                <input
                                    type="text" name="location" className="input-field"
                                    value={formData.location} onChange={handleChange}
                                />
                            </div>
                        </div>

                        {user?.role === 'worker' && (
                            <>
                                <div className="input-group">
                                    <label className="input-label">Skills (comma separated)</label>
                                    <input
                                        type="text" name="skills" className="input-field"
                                        value={formData.skills} onChange={handleChange}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Experience</label>
                                    <input
                                        type="text" name="experience" className="input-field"
                                        value={formData.experience} onChange={handleChange}
                                    />
                                </div>
                            </>
                        )}

                        <div className="auth-actions">
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Update Profile</button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        </DashboardLayout>
    );
};

export default Profile;
