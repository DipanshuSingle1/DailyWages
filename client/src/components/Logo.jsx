import React from 'react';
import { Coins } from 'lucide-react';
import { motion } from 'framer-motion';

const Logo = ({ size = 32, className = "" }) => {
    return (
        <motion.div
            className={`logo-container ${className}`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative'
            }}
        >
            {/* Background Glow */}
            <div style={{
                position: 'absolute',
                width: size * 1.5,
                height: size * 1.5,
                background: 'var(--vibrant-indigo)',
                filter: 'blur(15px)',
                opacity: 0.3,
                zIndex: -1
            }}></div>

            {/* Icon Wrapper with Gradient SVG Mask */}
            <div style={{
                width: size,
                height: size,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, var(--vibrant-indigo), var(--vibrant-rose), var(--vibrant-amber))',
                borderRadius: '10px',
                padding: '4px',
                boxShadow: 'var(--glow-sm)',
                border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
                <Coins size={size * 0.75} color="white" strokeWidth={2.5} />
            </div>
        </motion.div>
    );
};

export default Logo;
