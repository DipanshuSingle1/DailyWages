import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetchProfile();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem("token");

            const res = await axios.get(
                'http://localhost:5001/api/auth/profile',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUser(res.data);
        } catch (err) {
            localStorage.removeItem('token');
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const res = await axios.post(
            'http://localhost:5001/api/auth/login',
            { email, password }
        );

        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);

        return res.data.user;
    };

    const register = async (userData) => {
        const res = await axios.post(
            'http://localhost:5001/api/auth/register',
            userData
        );

        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);

        return res.data.user;
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    const updateProfile = async (updatedData) => {
        const token = localStorage.getItem("token");
        const res = await axios.put(
            'http://localhost:5001/api/auth/profile',
            updatedData,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        setUser(res.data);
        return res.data;
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
};