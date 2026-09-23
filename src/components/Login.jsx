import { useState } from 'react';
import PropTypes from 'prop-types';
import api from '../services/api';

const Login = ({ onLogin }) => {
    const [selectedRole, setSelectedRole] = useState('');
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const roles = [
        { id: 'member', name: 'Community Member', icon: '👨‍👩‍👧', description: 'Access all community services' },
        { id: 'asha', name: 'ASHA Worker', icon: '👩‍⚕️', description: 'Manage health profiles & tracking' },
        { id: 'volunteer', name: 'Volunteer/Helper', icon: '🧑‍🚒', description: 'Help with food bank & emergencies' },
        { id: 'admin', name: 'Local Authority', icon: '🏛️', description: 'Monitor & manage civic issues' }
    ];

    // Simple login - accepts any name/password
    const handleLogin = async (e) => {
        e.preventDefault();

        if (!selectedRole) {
            setError('Please select a role first');
            return;
        }

        if (!name.trim()) {
            setError('Please enter your name');
            return;
        }

        if (!password.trim()) {
            setError('Please enter a password');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const role = roles.find(r => r.id === selectedRole);
            const userData = {
                name: name.trim(),
                role: role.name,
                roleId: selectedRole,
                uid: 'user-' + Date.now(),
                email: `${name.trim().toLowerCase().replace(/\s+/g, '.')}@communityone.app`
            };

            // Save user to Neon PostgreSQL database
            try {
                await api.createOrUpdateUser(userData);
                console.log('✅ User saved to database');
            } catch (dbError) {
                console.log('⚠️ Database save failed, continuing with local login:', dbError.message);
            }

            onLogin(userData);
        } catch (err) {
            setError('Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Quick demo login
    const handleDemoLogin = () => {
        if (!selectedRole) {
            setError('Please select a role first');
            return;
        }
        const role = roles.find(r => r.id === selectedRole);
        onLogin({
            name: 'Demo User',
            role: role.name,
            roleId: selectedRole,
            uid: 'demo-' + Date.now(),
            email: 'demo@communityone.app',
            isDemo: true
        });
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Animated background orbs */}
            <div style={{
                position: 'absolute',
                top: '10%',
                left: '10%',
                width: '300px',
                height: '300px',
                background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)',
                borderRadius: '50%',
                animation: 'float 8s ease-in-out infinite'
            }} />
            <div style={{
                position: 'absolute',
                bottom: '10%',
                right: '10%',
                width: '400px',
                height: '400px',
                background: 'radial-gradient(circle, rgba(240,147,251,0.2) 0%, transparent 70%)',
                borderRadius: '50%',
                animation: 'float 10s ease-in-out infinite reverse'
            }} />

            <div style={{
                maxWidth: '440px',
                width: '100%',
                background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.2) 50%, rgba(240, 147, 251, 0.15) 100%)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderRadius: '28px',
                padding: '2.5rem',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                position: 'relative',
                zIndex: 1
            }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
                    <div style={{
                        fontSize: '3rem',
                        marginBottom: '0.5rem',
                        filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))'
                    }}>🌐</div>
                    <h1 style={{
                        fontSize: '1.75rem',
                        fontWeight: '800',
                        color: 'white',
                        textShadow: '0 2px 10px rgba(0,0,0,0.2)',
                        marginBottom: '0.25rem'
                    }}>CommunityOne AI</h1>
                    <p style={{
                        color: 'rgba(255, 255, 255, 0.8)',
                        fontSize: '0.875rem'
                    }}>
                        Select your role to get started
                    </p>
                </div>

                {/* Role Selection - 2x2 Grid of Small Squares */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '0.75rem',
                    marginBottom: '1.5rem'
                }}>
                    {roles.map(role => (
                        <div
                            key={role.id}
                            onClick={() => setSelectedRole(role.id)}
                            style={{
                                cursor: 'pointer',
                                padding: '1rem',
                                borderRadius: '16px',
                                textAlign: 'center',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                background: selectedRole === role.id
                                    ? 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.9) 100%)'
                                    : 'rgba(255, 255, 255, 0.1)',
                                border: selectedRole === role.id
                                    ? '2px solid rgba(255, 255, 255, 0.9)'
                                    : '2px solid rgba(255, 255, 255, 0.2)',
                                boxShadow: selectedRole === role.id
                                    ? '0 10px 30px -5px rgba(0, 0, 0, 0.3), inset 0 1px 2px rgba(255,255,255,0.5)'
                                    : '0 2px 8px rgba(0, 0, 0, 0.1)',
                                transform: selectedRole === role.id ? 'scale(1.03)' : 'scale(1)'
                            }}
                        >
                            <div style={{
                                fontSize: '1.75rem',
                                marginBottom: '0.375rem',
                                filter: selectedRole === role.id ? 'none' : 'brightness(1.1)'
                            }}>{role.icon}</div>
                            <div style={{
                                fontWeight: '600',
                                fontSize: '0.7rem',
                                color: selectedRole === role.id ? '#667eea' : 'rgba(255, 255, 255, 0.95)',
                                lineHeight: '1.2',
                                textShadow: selectedRole === role.id ? 'none' : '0 1px 2px rgba(0,0,0,0.2)'
                            }}>{role.name}</div>
                        </div>
                    ))}
                </div>

                {/* Error Message */}
                {error && (
                    <div style={{
                        background: 'rgba(220, 38, 38, 0.2)',
                        backdropFilter: 'blur(10px)',
                        color: '#fecaca',
                        padding: '0.75rem 1rem',
                        borderRadius: '12px',
                        fontSize: '0.8rem',
                        marginBottom: '1rem',
                        border: '1px solid rgba(254, 202, 202, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <span>⚠️</span>
                        <span>{error}</span>
                    </div>
                )}

                {/* Login Form - Name and Password only */}
                <form onSubmit={handleLogin} style={{ marginBottom: '1rem' }}>
                    <div style={{ marginBottom: '0.75rem' }}>
                        <input
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="👤  Your Name"
                            style={{
                                width: '100%',
                                padding: '0.9rem 1rem',
                                borderRadius: '14px',
                                border: '2px solid rgba(255, 255, 255, 0.2)',
                                fontSize: '0.9rem',
                                outline: 'none',
                                transition: 'all 0.3s',
                                background: 'rgba(255, 255, 255, 0.1)',
                                backdropFilter: 'blur(10px)',
                                color: 'white',
                                boxSizing: 'border-box'
                            }}
                            onFocus={e => {
                                e.target.style.borderColor = 'rgba(255, 255, 255, 0.5)';
                                e.target.style.background = 'rgba(255, 255, 255, 0.15)';
                                e.target.style.boxShadow = '0 0 20px rgba(255, 255, 255, 0.1)';
                            }}
                            onBlur={e => {
                                e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                                e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                                e.target.style.boxShadow = 'none';
                            }}
                        />
                    </div>
                    <div style={{ marginBottom: '1.25rem' }}>
                        <input
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            placeholder="🔒  Password"
                            style={{
                                width: '100%',
                                padding: '0.9rem 1rem',
                                borderRadius: '14px',
                                border: '2px solid rgba(255, 255, 255, 0.2)',
                                fontSize: '0.9rem',
                                outline: 'none',
                                transition: 'all 0.3s',
                                background: 'rgba(255, 255, 255, 0.1)',
                                backdropFilter: 'blur(10px)',
                                color: 'white',
                                boxSizing: 'border-box'
                            }}
                            onFocus={e => {
                                e.target.style.borderColor = 'rgba(255, 255, 255, 0.5)';
                                e.target.style.background = 'rgba(255, 255, 255, 0.15)';
                                e.target.style.boxShadow = '0 0 20px rgba(255, 255, 255, 0.1)';
                            }}
                            onBlur={e => {
                                e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                                e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                                e.target.style.boxShadow = 'none';
                            }}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading || !selectedRole}
                        style={{
                            width: '100%',
                            padding: '1rem',
                            borderRadius: '14px',
                            border: 'none',
                            background: loading || !selectedRole
                                ? 'rgba(255, 255, 255, 0.2)'
                                : 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
                            color: loading || !selectedRole ? 'rgba(255,255,255,0.5)' : '#667eea',
                            fontSize: '0.95rem',
                            fontWeight: '700',
                            cursor: loading || !selectedRole ? 'not-allowed' : 'pointer',
                            transition: 'all 0.3s',
                            boxShadow: loading || !selectedRole
                                ? 'none'
                                : '0 8px 25px rgba(0, 0, 0, 0.2)',
                            textShadow: 'none'
                        }}
                    >
                        {loading ? '⏳ Signing in...' : '✨ Enter Community'}
                    </button>
                </form>

                {/* Divider */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    margin: '1.25rem 0'
                }}>
                    <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)' }} />
                    <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem', fontWeight: '500' }}>or quick start</span>
                    <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)' }} />
                </div>

                {/* Demo Button */}
                <button
                    onClick={handleDemoLogin}
                    disabled={loading || !selectedRole}
                    style={{
                        width: '100%',
                        padding: '0.9rem',
                        borderRadius: '14px',
                        border: '2px solid rgba(255, 255, 255, 0.3)',
                        background: loading || !selectedRole
                            ? 'rgba(255, 255, 255, 0.05)'
                            : 'rgba(255, 255, 255, 0.1)',
                        color: loading || !selectedRole ? 'rgba(255,255,255,0.4)' : 'white',
                        cursor: loading || !selectedRole ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        fontSize: '0.85rem',
                        fontWeight: '600',
                        transition: 'all 0.3s',
                        backdropFilter: 'blur(10px)'
                    }}
                >
                    🚀 Try Demo Mode
                </button>
                <p style={{
                    textAlign: 'center',
                    marginTop: '0.75rem',
                    color: 'rgba(255,255,255,0.5)',
                    fontSize: '0.7rem'
                }}>
                    Demo mode lets you explore all features instantly
                </p>

                {/* Sign Up Section */}
                <div style={{
                    marginTop: '1.5rem',
                    paddingTop: '1.5rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.15)'
                }}>
                    <p style={{
                        textAlign: 'center',
                        color: 'rgba(255,255,255,0.7)',
                        fontSize: '0.85rem',
                        marginBottom: '0.75rem'
                    }}>
                        Don&apos;t have an account?
                    </p>
                    <button
                        onClick={() => alert('Sign up functionality coming soon! For now, you can use any name and password to login.')}
                        style={{
                            width: '100%',
                            padding: '0.9rem',
                            borderRadius: '14px',
                            border: '2px solid rgba(255, 255, 255, 0.4)',
                            background: 'rgba(255, 255, 255, 0.05)',
                            color: 'white',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                            transition: 'all 0.3s',
                            backdropFilter: 'blur(10px)'
                        }}
                        onMouseEnter={e => {
                            e.target.style.background = 'rgba(255, 255, 255, 0.15)';
                            e.target.style.borderColor = 'rgba(255, 255, 255, 0.6)';
                            e.target.style.transform = 'translateY(-2px)';
                            e.target.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.2)';
                        }}
                        onMouseLeave={e => {
                            e.target.style.background = 'rgba(255, 255, 255, 0.05)';
                            e.target.style.borderColor = 'rgba(255, 255, 255, 0.4)';
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = 'none';
                        }}
                    >
                        ✨ Create New Account
                    </button>
                </div>
            </div>

            {/* CSS Animations */}
            <style>{`
                @keyframes float {
                    0%, 100% { transform: translate(0, 0); }
                    25% { transform: translate(10px, -10px); }
                    50% { transform: translate(0, -20px); }
                    75% { transform: translate(-10px, -10px); }
                }
                input::placeholder {
                    color: rgba(255, 255, 255, 0.5);
                }
            `}</style>
        </div>
    );
};

Login.propTypes = {
    onLogin: PropTypes.func.isRequired,
};

export default Login;
