import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import Logo from '../components/Logo';
import '../styles/Auth.css';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'worker',
        phone: '',
        location: ''
    });
    const { register } = useAuth();
    const navigate = useNavigate();

    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.6, ease: "easeOut", staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const user = await register(formData);
            toast.success('Account created successfully!');
            if (user.role === 'worker') navigate('/worker-dashboard');
            else navigate('/customer-dashboard');
        } catch (err) {
            let errorMsg = 'Registration failed';
            if (err.response) {
                errorMsg = err.response.data.error || err.response.data.message || errorMsg;
            } else if (err.request) {
                errorMsg = 'Server is unreachable. Please check if the backend is running.';
            } else {
                errorMsg = err.message;
            }
            toast.error(errorMsg);
        }
    };

    return (
        <motion.div
            className="auth-page"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <header className="auth-header">
                <div className="logo">
                    <Logo size={28} />
                    Daily Wages.
                </div>
                <nav className="auth-nav">
                    <Link to="/">Home</Link>
                    <Link to="/register">Join</Link>
                </nav>
            </header>

            <main className="auth-content">
                <motion.span className="auth-subtitle" variants={itemVariants}>Start for free</motion.span>
                <motion.h1 className="auth-title" variants={itemVariants}>Create new account.</motion.h1>
                <motion.p className="auth-switch" variants={itemVariants}>
                    Already A Member? <Link to="/login" className="auth-link">Log In</Link>
                </motion.p>

                <motion.form className="auth-form" onSubmit={handleSubmit} variants={itemVariants}>
                    <div className="form-row">
                        <div className="input-group">
                            <label className="input-label">Full Name</label>
                            <input
                                type="text" name="name" className="input-field"
                                placeholder="John Doe" required onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Email</label>
                        <input
                            type="email" name="email" className="input-field"
                            placeholder="john@example.com" required onChange={handleChange}
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Password</label>
                        <input
                            type="password" name="password" className="input-field"
                            placeholder="........" required onChange={handleChange}
                        />
                    </div>

                    <div className="form-row">
                        <div className="input-group">
                            <label className="input-label">Phone Number</label>
                            <input
                                type="text" name="phone" className="input-field"
                                placeholder="+1 234 567 890" required onChange={handleChange}
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Location</label>
                            <input
                                type="text" name="location" className="input-field"
                                placeholder="New York, NY" required onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="role-selector">
                        <div
                            className={`role-option ${formData.role === 'worker' ? 'active' : ''}`}
                            onClick={() => setFormData({ ...formData, role: 'worker' })}
                        >
                            Worker
                        </div>
                        <div
                            className={`role-option ${formData.role === 'customer' ? 'active' : ''}`}
                            onClick={() => setFormData({ ...formData, role: 'customer' })}
                        >
                            Customer
                        </div>
                    </div>

                    <div className="auth-actions">
                        <button type="submit" className="btn btn-primary">Create account</button>
                    </div>
                </motion.form>
            </main>
        </motion.div>
    );
};

export default Register;
