
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import FormField from './FormField';
import './AuthForm.css';
import { useNavigate, useLocation } from 'react-router-dom';

export default function AuthForm({ mode }) {
    const { login, register } = useAuth();
    const isRegister = mode === 'register';
    const navigate = useNavigate();
    const location = useLocation();

    const [values, setValues] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setValues(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        if (isRegister && !values.name.trim()) {
            setError('Please enter your name.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
            setError('Please enter a valid email address.');
            return;
        }

        if (!values.password) {
            setError('Please enter your password.');
            return;
        }

        if (isRegister) {
            if (
                values.password.length < 8 ||
                !/[A-Za-z]/.test(values.password) ||
                !/\d/.test(values.password)
            ) {
                setError('Password must be at least 8 characters and contain a letter and a number.');
                return;
            }

            if (values.password !== values.confirmPassword) {
                setError('Passwords do not match.');
                return;
            }
        }

        setError('');
        setLoading(true);

        try {
            if (isRegister) {
                const { confirmPassword, ...data } = values;
                await register(data);
            } else {
                await login({
                    email: values.email.trim(),
                    password: values.password
                });
            }
            const { from, bookingDraft } = location.state || {};

            navigate(
                from
                    ? { pathname: from.pathname, search: from.search, hash: from.hash }
                    : "/", { replace: true, state: bookingDraft ? { bookingDraft } : null });

        } catch (err) {
            setError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="authForm" onSubmit={handleSubmit}>
            <h2 className="formTitle">
                {isRegister ? 'Create your account' : 'Welcome back!'}
            </h2>

            <p className="formDescription">
                {isRegister
                    ? 'Join BookIt and start booking services.'
                    : 'Sign in to continue to your account.'
                }
            </p>

            {isRegister && (
                <FormField
                    label="Full name"
                    name="name"
                    value={values.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                />
            )}

            <FormField
                label="Email address"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                placeholder="name@example.com"
            />

            <FormField
                label="Password"
                name="password"
                type="password"
                value={values.password}
                onChange={handleChange}
                placeholder="Enter your password"
            />

            {isRegister && (
                <FormField
                    label="Confirm password"
                    name="confirmPassword"
                    type="password"
                    value={values.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat your password"
                />
            )}

            {error && <p className="formError">{error}</p>}

            <button type="submit" className="submitButton" disabled={loading}>
                {loading
                    ? 'Please wait...'
                    : isRegister
                        ? 'Create account'
                        : 'Sign in to your account'
                }
            </button>
        </form>
    );
}
