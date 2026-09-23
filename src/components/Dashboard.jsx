import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import api from '../services/api';

const Dashboard = ({ user, onNavigate }) => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [dbStatus, setDbStatus] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [statsData, healthData] = await Promise.all([
                api.getStats(),
                api.healthCheck()
            ]);
            setStats(statsData.stats);
            setDbStatus(healthData);
        } catch (error) {
            // Use default data if API fails
            setStats({
                users: 0,
                roadReports: { total: 0, resolved: 0 },
                healthProfiles: 0,
                foodDonations: { total: 0, available: 0 },
                emergencyAlerts: { total: 0, active: 0 },
                civicIssues: { total: 0, pending: 0 }
            });
        } finally {
            setLoading(false);
        }
    };

    const modules = [
        {
            id: 'health',
            icon: '🩺',
            title: 'Health & ASHA',
            description: 'Family health profiles, pregnancy & vaccination tracking, AI risk prediction',
            color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            stats: { label: 'Active Profiles', value: stats?.healthProfiles || 0 }
        },
        {
            id: 'safety',
            icon: '🚨',
            title: 'Safety & Emergency',
            description: 'Accident reporting, neighbor alerts, disaster management, emergency map',
            color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            stats: { label: 'Active Alerts', value: stats?.emergencyAlerts?.active || 0 }
        },
        {
            id: 'road',
            icon: '🚦',
            title: 'Road & Infrastructure',
            description: 'Accident zones, road conditions, pothole reporting, AI risk heatmaps',
            color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            stats: { label: 'Reports', value: stats?.roadReports?.total || 0 }
        },
        {
            id: 'blood',
            icon: '🩸',
            title: 'Blood Donation',
            description: 'Donor registry, emergency blood alerts, location-based matching',
            color: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
            stats: { label: 'Donors', value: stats?.users || 0 }
        },
        {
            id: 'foodbank',
            icon: '🍱',
            title: 'Food Bank',
            description: 'Excess food posting, volunteer coordination, pickup management',
            color: 'linear-gradient(135deg, #a8e063 0%, #56ab2f 100%)',
            stats: { label: 'Available', value: stats?.foodDonations?.available || 0 }
        },
        {
            id: 'waste',
            icon: '♻️',
            title: 'Waste Management',
            description: 'Disposal proof upload, AI verification, points & leaderboard',
            color: 'linear-gradient(135deg, #13547a 0%, #80d0c7 100%)',
            stats: { label: 'Points Earned', value: '12,456' }
        },
        {
            id: 'lostfound',
            icon: '🧳',
            title: 'Lost & Found',
            description: 'Lost/found item posts, AI-assisted matching, community help',
            color: 'linear-gradient(135deg, #875fc0 0%, #d84869 100%)',
            stats: { label: 'Items', value: '178' }
        },
        {
            id: 'civic',
            icon: '🏗️',
            title: 'Civic Issues',
            description: 'Garbage, water, streetlight, road issues with status tracking',
            color: 'linear-gradient(135deg, #ffd89b 0%, #19547b 100%)',
            stats: { label: 'Open Issues', value: stats?.civicIssues?.pending || 0 }
        }
    ];

    const roleBasedStats = {
        member: [
            { label: 'Total Reports', value: stats?.roadReports?.total || 0, trend: '+15%' },
            { label: 'Food Posts', value: stats?.foodDonations?.total || 0, trend: '+23%' },
            { label: 'Active Alerts', value: stats?.emergencyAlerts?.active || 0, trend: '+2' }
        ],
        asha: [
            { label: 'Health Profiles', value: stats?.healthProfiles || 0, trend: '+8' },
            { label: 'Active Alerts', value: stats?.emergencyAlerts?.active || 0, trend: '-5' },
            { label: 'Civic Issues', value: stats?.civicIssues?.total || 0, trend: '+2' }
        ],
        volunteer: [
            { label: 'Road Reports', value: stats?.roadReports?.total || 0, trend: '+12' },
            { label: 'Food Available', value: stats?.foodDonations?.available || 0, trend: '+45' },
            { label: 'Issues Resolved', value: stats?.roadReports?.resolved || 0, trend: '+3' }
        ],
        admin: [
            { label: 'Total Users', value: stats?.users || 0, trend: '+234' },
            { label: 'Open Issues', value: stats?.civicIssues?.pending || 0, trend: '-23' },
            { label: 'Resolved Reports', value: stats?.roadReports?.resolved || 0, trend: '+12' }
        ]
    };

    const displayStats = roleBasedStats[user.roleId] || roleBasedStats.member;

    // Filter modules based on user role
    const getAccessibleModules = () => {
        const userRole = user?.role || user?.roleId || '';

        // ASHA Worker only gets Health & ASHA
        if (userRole === 'ASHA Worker' || userRole === 'asha') {
            return modules.filter(m => m.id === 'health');
        }

        // All other roles get all modules
        return modules;
    };

    const displayModules = getAccessibleModules();

    return (
        <div className="animate-fade-in">
            {/* Welcome Section */}
            <div className="mb-8">
                <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                    Welcome back, {user.name}! 👋
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>
                    Here's your community dashboard - all services in one place
                </p>
                {dbStatus && (
                    <div className="mt-2 flex items-center gap-2">
                        <span className={`badge ${dbStatus.database === 'connected' ? 'badge-success' : 'badge-danger'}`}>
                            🗄️ Database: {dbStatus.database === 'connected' ? 'Connected' : 'Disconnected'}
                        </span>
                        {loading && <span className="badge badge-info">Loading live data...</span>}
                    </div>
                )}
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-3 gap-6 mb-8">
                {displayStats.map((stat, index) => (
                    <div key={index} className="stat-card animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                        <div className="stat-label">{stat.label}</div>
                        <div className="stat-value">{typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}</div>
                        <div className="stat-change positive">↑ {stat.trend}</div>
                    </div>
                ))}
            </div>

            {/* Modules Grid */}
            <div className="mb-6">
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Available Services</h3>
            </div>

            <div className="grid grid-cols-4 gap-6">
                {displayModules.map((module, index) => (
                    <div
                        key={module.id}
                        className="module-card animate-fade-in"
                        style={{ animationDelay: `${index * 50}ms` }}
                        onClick={() => onNavigate(module.id)}
                    >
                        <div
                            className="module-icon"
                            style={{ background: module.color }}
                        >
                            {module.icon}
                        </div>
                        <div className="module-title">{module.title}</div>
                        <div className="module-description">{module.description}</div>
                        <div className="mt-4 flex items-center justify-between">
                            <div className="text-sm font-semibold" style={{ color: 'var(--primary-500)' }}>
                                {typeof module.stats.value === 'number' ? module.stats.value.toLocaleString() : module.stats.value}
                            </div>
                            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                {module.stats.label}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Quick Actions - Hide for ASHA workers */}
            {(user?.role !== 'ASHA Worker' && user?.roleId !== 'asha') && (
                <div className="mt-8">
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Quick Actions</h3>
                    <div className="grid grid-cols-4 gap-4">
                        <button className="btn btn-primary" onClick={() => onNavigate('safety')}>
                            🚨 Report Emergency
                        </button>
                        <button className="btn btn-secondary" onClick={() => onNavigate('civic')}>
                            🏗️ Report Issue
                        </button>
                        <button className="btn" style={{ background: 'var(--success-gradient)', color: 'white' }} onClick={() => onNavigate('blood')}>
                            🩸 Donate Blood
                        </button>
                        <button className="btn" style={{ background: 'var(--warning-gradient)', color: 'white' }} onClick={() => onNavigate('foodbank')}>
                            🍱 Share Food
                        </button>
                    </div>
                </div>
            )}

            {/* Recent Activity */}
            <div className="mt-8">
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Recent Community Activity</h3>
                <div className="card">
                    <div className="flex items-center justify-between mb-4 pb-4" style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <div className="flex items-center gap-4">
                            <div style={{ fontSize: '1.5rem' }}>🩺</div>
                            <div>
                                <div className="font-semibold">Vaccination camp scheduled</div>
                                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Community Health Center • 2 hours ago</div>
                            </div>
                        </div>
                        <span className="badge badge-info">Health</span>
                    </div>

                    <div className="flex items-center justify-between mb-4 pb-4" style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <div className="flex items-center gap-4">
                            <div style={{ fontSize: '1.5rem' }}>🚦</div>
                            <div>
                                <div className="font-semibold">Pothole reported on MG Road</div>
                                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Road Infrastructure • 4 hours ago</div>
                            </div>
                        </div>
                        <span className="badge badge-warning">In Progress</span>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div style={{ fontSize: '1.5rem' }}>♻️</div>
                            <div>
                                <div className="font-semibold">Community cleanup drive - 250 participants</div>
                                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Waste Management • 6 hours ago</div>
                            </div>
                        </div>
                        <span className="badge badge-success">Completed</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

Dashboard.propTypes = {
    user: PropTypes.shape({
        uid: PropTypes.string,
        name: PropTypes.string,
        email: PropTypes.string,
        roleId: PropTypes.string,
    }).isRequired,
    onNavigate: PropTypes.func.isRequired,
};

export default Dashboard;
