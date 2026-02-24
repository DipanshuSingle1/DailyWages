import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Logo from '../components/Logo';
import '../styles/Auth.css';

const Home = () => {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { duration: 0.6, ease: "easeOut" }
        }
    };

    return (
        <motion.div
            className="auth-page"
            style={{ alignItems: 'center', textAlign: 'center' }}
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <header className="auth-header">
                <motion.div className="logo" variants={itemVariants}>
                    <Logo size={32} />
                    Daily Wages.
                </motion.div>
                <nav className="auth-nav">
                    <Link to="/login">Log In</Link>
                    <Link to="/register" className="auth-link">Join Free</Link>
                </nav>
            </header>

            <main className="auth-content" style={{ marginTop: '5rem' }}>
                <motion.h1
                    className="auth-title text-gradient-vibrant"
                    style={{ fontSize: '4.5rem' }}
                    variants={itemVariants}
                >
                    Connect with local help, instantly.
                </motion.h1>
                <motion.p
                    className="auth-switch"
                    style={{ fontSize: '1.25rem', maxWidth: '800px', margin: '0 auto 3rem' }}
                    variants={itemVariants}
                >
                    Daily Wages is the easiest way to find skilled workers for your daily needs or find jobs in your local area.
                    Built for plumbers, electricians, sweepers, and everyone in between.
                </motion.p>

                <motion.div className="auth-actions" style={{ justifyContent: 'center' }} variants={itemVariants}>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Link to="/register" className="btn btn-primary" style={{ padding: '1rem 3rem' }}>Get Started</Link>
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Link to="/login" className="btn btn-secondary" style={{ padding: '1rem 3rem' }}>Browse Jobs</Link>
                    </motion.div>
                </motion.div>

                <motion.div className="stats-grid" style={{ marginTop: '5rem', width: '100%' }} variants={containerVariants}>
                    {[
                        { value: '500+', label: 'Verified Workers' },
                        { value: '1200+', label: 'Jobs Completed' },
                        { value: '24/7', label: 'Support Available' }
                    ].map((stat, index) => (
                        <motion.div
                            key={index}
                            className="stat-card glass"
                            variants={itemVariants}
                            whileHover={{ y: -10, borderColor: index === 0 ? 'var(--vibrant-indigo)' : index === 1 ? 'var(--vibrant-rose)' : 'var(--vibrant-amber)', boxShadow: index === 0 ? 'var(--glow-md)' : index === 1 ? 'var(--glow-rose)' : 'var(--glow-amber)' }}
                        >
                            <div className="stat-value" style={{
                                background: index === 0 ? 'linear-gradient(135deg, var(--vibrant-indigo), var(--vibrant-cyan))' :
                                    index === 1 ? 'linear-gradient(135deg, var(--vibrant-rose), var(--vibrant-violet))' :
                                        'linear-gradient(135deg, var(--vibrant-amber), var(--vibrant-rose))',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>{stat.value}</div>
                            <div className="stat-label">{stat.label}</div>
                        </motion.div>
                    ))}
                </motion.div>
            </main>
        </motion.div>
    );
};

export default Home;
