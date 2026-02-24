import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import Logo from './Logo';
import {
    LayoutDashboard, Briefcase, User, LogOut,
    Menu, X, ClipboardList, Users, PlusCircle, History
} from 'lucide-react';

const Sidebar = ({ role }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const sidebarVariants = {
        hidden: { x: -260 },
        visible: {
            x: 0,
            transition: { type: 'spring', damping: 25, stiffness: 120 }
        }
    };

    const linkVariants = {
        hover: { x: 5, color: 'var(--accent-blue)' },
        tap: { scale: 0.98 }
    };

    return (
        <motion.div
            className="sidebar"
            initial="hidden"
            animate="visible"
            variants={sidebarVariants}
        >
            <div className="sidebar-logo">
                <Logo size={24} />
                Daily Wages
            </div>

            <nav className="sidebar-nav">
                {role === 'worker' ? (
                    <>
                        <motion.div whileHover="hover" whileTap="tap" variants={linkVariants}>
                            <NavLink to="/worker-dashboard" end className="nav-link">
                                <LayoutDashboard size={20} /> Dashboard
                            </NavLink>
                        </motion.div>
                        <motion.div whileHover="hover" whileTap="tap" variants={linkVariants}>
                            <NavLink to="/accepted-jobs" className="nav-link">
                                <History size={20} /> Accepted Jobs
                            </NavLink>
                        </motion.div>
                        <motion.div whileHover="hover" whileTap="tap" variants={linkVariants}>
                            <NavLink to="/my-applications" className="nav-link">
                                <ClipboardList size={20} /> My Applications
                            </NavLink>
                        </motion.div>
                    </>
                ) : (
                    <>
                        <motion.div whileHover="hover" whileTap="tap" variants={linkVariants}>
                            <NavLink to="/customer-dashboard" end className="nav-link">
                                <LayoutDashboard size={20} /> Dashboard
                            </NavLink>
                        </motion.div>
                    </>
                )}
                <motion.div whileHover="hover" whileTap="tap" variants={linkVariants}>
                    <NavLink to="/profile" className="nav-link">
                        <User size={20} /> Profile
                    </NavLink>
                </motion.div>
            </nav>

            <div className="sidebar-footer">
                <motion.button
                    onClick={handleLogout}
                    className="nav-link"
                    style={{ width: '100%', border: 'none', background: 'none' }}
                    whileHover={{ x: 5, color: 'var(--accent-red)' }}
                    whileTap={{ scale: 0.98 }}
                >
                    <LogOut size={20} /> Logout
                </motion.button>
            </div>
        </motion.div>
    );
};

export default Sidebar;
