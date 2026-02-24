import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import Logo from '../components/Logo';
import '../styles/Auth.css';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const { login } = useAuth();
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
            const user = await login(formData.email, formData.password);
            toast.success('Logged in successfully!');
            if (user.role === 'worker') navigate('/worker-dashboard');
            else navigate('/customer-dashboard');
        } catch (err) {
            let errorMsg = 'Login failed';
            if (err.response) {
                errorMsg = err.response.data.message || errorMsg;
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
                <motion.span className="auth-subtitle" variants={itemVariants}>Welcome Back</motion.span>
                <motion.h1 className="auth-title" variants={itemVariants}>Log into account.</motion.h1>
                <motion.p className="auth-switch" variants={itemVariants}>
                    Not a Member? <Link to="/register" className="auth-link">Sign Up</Link>
                </motion.p>

                <motion.form className="auth-form" onSubmit={handleSubmit} variants={itemVariants}>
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

                    <div className="auth-actions">
                        <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>Log In</button>
                    </div>
                </motion.form>
            </main>
        </motion.div>
    );
};

export default Login;
