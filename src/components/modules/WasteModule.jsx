import { useState, useRef } from 'react';

const WasteModule = ({ user, onNavigate }) => {
    const [activeTab, setActiveTab] = useState('upload');
    const [selectedFile, setSelectedFile] = useState(null);
    const [wasteData, setWasteData] = useState({
        type: '',
        weight: ''
    });
    const fileInputRef = useRef(null);

    const userStats = {
        points: 2450,
        rank: 23,
        totalUploads: 45,
        verified: 42,
        badges: ['🌟 Eco Warrior', '♻️ Green Champion', '🏆 Top 50']
    };

    const recentUploads = [
        { id: 1, type: 'Plastic Waste', weight: '2.5 kg', date: '2 hours ago', status: 'Verified', points: 50 },
        { id: 2, type: 'Organic Waste', weight: '5 kg', date: '1 day ago', status: 'Verified', points: 75 },
        { id: 3, type: 'E-Waste', weight: '1.2 kg', date: '2 days ago', status: 'Pending', points: 0 }
    ];

    const leaderboard = [
        { rank: 1, name: 'Rajesh Kumar', points: 8456, uploads: 167, badge: '👑' },
        { rank: 2, name: 'Priya Sharma', points: 7234, uploads: 143, badge: '🥈' },
        { rank: 3, name: 'Amit Patel', points: 6890, uploads: 134, badge: '🥉' },
        { rank: 4, name: 'Sunita Devi', points: 5432, uploads: 108, badge: '⭐' },
        { rank: 5, name: 'Vikram Singh', points: 4567, uploads: 91, badge: '⭐' }
    ];

    const rewards = [
        { id: 1, name: '₹50 Voucher', points: 500, type: 'Shopping', available: 5 },
        { id: 2, name: '₹100 Voucher', points: 1000, type: 'Groceries', available: 3 },
        { id: 3, name: 'Tree Plantation Certificate', points: 2000, type: 'Environment', available: 10 },
        { id: 4, name: '₹500 Gift Card', points: 5000, type: 'Premium', available: 1 }
    ];

    const handleFileSelect = (e) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const triggerFileUpload = () => {
        fileInputRef.current.click();
    };

    const handleSubmit = () => {
        if (!wasteData.type || !wasteData.weight || !selectedFile) {
            alert('Please fill in all fields and upload a photo.');
            return;
        }

        // Simulate API call
        alert('Proof uploaded successfully! AI verification in progress. Points will be credited shortly.');

        // Reset form
        setWasteData({ type: '', weight: '' });
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="animate-fade-in">
            {/* Back Button */}
            <button
                className="btn btn-ghost mb-4 flex items-center gap-2"
                onClick={() => onNavigate('dashboard')}
                style={{ color: 'var(--text-secondary)' }}
            >
                ← Back to Dashboard
            </button>

            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>♻️ Waste Management</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>
                        Upload disposal proof, earn points, win rewards - AI verified
                    </p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => setActiveTab('upload')}
                >
                    📸 Upload Disposal Proof
                </button>
            </div>

            {/* User Stats Card */}
            <div className="card mb-8" style={{ background: 'var(--success-gradient)', color: 'white' }}>
                <div className="grid grid-cols-5 gap-6">
                    <div className="text-center">
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🏆</div>
                        <div className="text-sm" style={{ opacity: 0.9 }}>Your Rank</div>
                        <div className="text-3xl font-bold mt-1">#{userStats.rank}</div>
                    </div>
                    <div className="text-center">
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>⭐</div>
                        <div className="text-sm" style={{ opacity: 0.9 }}>Total Points</div>
                        <div className="text-3xl font-bold mt-1">{userStats.points}</div>
                    </div>
                    <div className="text-center">
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📤</div>
                        <div className="text-sm" style={{ opacity: 0.9 }}>Uploads</div>
                        <div className="text-3xl font-bold mt-1">{userStats.totalUploads}</div>
                    </div>
                    <div className="text-center">
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>✅</div>
                        <div className="text-sm" style={{ opacity: 0.9 }}>Verified</div>
                        <div className="text-3xl font-bold mt-1">{userStats.verified}</div>
                    </div>
                    <div className="text-center">
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎖️</div>
                        <div className="text-sm" style={{ opacity: 0.9 }}>Badges Earned</div>
                        <div className="text-xl font-bold mt-1">{userStats.badges.length}</div>
                    </div>
                </div>
                <div className="flex gap-2 mt-4 flex-wrap justify-center">
                    {userStats.badges.map((badge, idx) => (
                        <span key={idx} className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', fontSize: '0.875rem', padding: '0.5rem 1rem' }}>
                            {badge}
                        </span>
                    ))}
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-6 mb-8">
                <div className="stat-card">
                    <div className="stat-label">Total Waste Managed</div>
                    <div className="stat-value">245 tons</div>
                    <div className="stat-change positive">↑ +12 tons this week</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Active Users</div>
                    <div className="stat-value">5,678</div>
                    <div className="stat-change positive">↑ +234 this month</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Verification Rate</div>
                    <div className="stat-value">94%</div>
                    <div className="stat-change positive">AI accuracy</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Points Distributed</div>
                    <div className="stat-value">1.2M</div>
                    <div className="stat-change positive">↑ +45K this week</div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6" style={{ borderBottom: '2px solid var(--border-color)' }}>
                {['upload', 'history', 'leaderboard', 'rewards'].map(tab => (
                    <button
                        key={tab}
                        className="btn btn-ghost"
                        style={{
                            borderRadius: '0',
                            borderBottom: activeTab === tab ? '3px solid var(--primary-500)' : 'none',
                            color: activeTab === tab ? 'var(--primary-500)' : 'var(--text-secondary)'
                        }}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            {activeTab === 'upload' && (
                <div className="grid grid-cols-2 gap-6">
                    <div className="card">
                        <h3 className="mb-4">📸 Upload Disposal Proof</h3>
                        <div className="form-group">
                            <label className="form-label">Waste Type</label>
                            <select
                                className="form-select"
                                value={wasteData.type}
                                onChange={(e) => setWasteData({ ...wasteData, type: e.target.value })}
                            >
                                <option value="">Select waste type...</option>
                                <option>Plastic Waste</option>
                                <option>Organic Waste</option>
                                <option>E-Waste</option>
                                <option>Paper/Cardboard</option>
                                <option>Metal Waste</option>
                                <option>Glass Waste</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Estimated Weight (kg)</label>
                            <input
                                type="number"
                                className="form-input"
                                placeholder="Enter weight"
                                value={wasteData.weight}
                                onChange={(e) => setWasteData({ ...wasteData, weight: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Upload Disposal Photo</label>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileSelect}
                                accept="image/*"
                                style={{ display: 'none' }}
                            />
                            <div
                                onClick={triggerFileUpload}
                                style={{
                                    border: `2px dashed ${selectedFile ? 'var(--success)' : 'var(--border-color)'}`,
                                    borderRadius: 'var(--radius-md)',
                                    padding: '3rem',
                                    textAlign: 'center',
                                    background: selectedFile ? 'rgba(0, 200, 83, 0.1)' : 'var(--bg-secondary)',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                                    {selectedFile ? '✅' : '📸'}
                                </div>
                                <div className="font-semibold">
                                    {selectedFile ? selectedFile.name : 'Click to upload or drag and drop'}
                                </div>
                                <div className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                                    {selectedFile ? 'Click to change file' : 'PNG, JPG up to 10MB'}
                                </div>
                            </div>
                        </div>
                        <button
                            className="btn btn-primary btn-lg"
                            style={{ width: '100%' }}
                            onClick={handleSubmit}
                        >
                            🤖 Submit for AI Verification
                        </button>
                    </div>

                    <div className="card" style={{ background: 'var(--primary-gradient)', color: 'white' }}>
                        <h3 style={{ color: 'white', marginBottom: '1rem' }}>🤖 AI Verification Process</h3>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    background: 'rgba(255,255,255,0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    1
                                </div>
                                <div>
                                    <div className="font-semibold mb-1">Image Analysis</div>
                                    <div style={{ opacity: 0.9, fontSize: '0.875rem' }}>
                                        AI identifies waste type and verifies authenticity
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    background: 'rgba(255,255,255,0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    2
                                </div>
                                <div>
                                    <div className="font-semibold mb-1">Weight Validation</div>
                                    <div style={{ opacity: 0.9, fontSize: '0.875rem' }}>
                                        Cross-checks with visual estimation
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    background: 'rgba(255,255,255,0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    3
                                </div>
                                <div>
                                    <div className="font-semibold mb-1">Points Calculation</div>
                                    <div style={{ opacity: 0.9, fontSize: '0.875rem' }}>
                                        Awards points based on type and weight
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    background: 'rgba(255,255,255,0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    4
                                </div>
                                <div>
                                    <div className="font-semibold mb-1">Instant Credit</div>
                                    <div style={{ opacity: 0.9, fontSize: '0.875rem' }}>
                                        Points added to your account automatically
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'history' && (
                <div className="grid gap-4">
                    {recentUploads.map(upload => (
                        <div key={upload.id} className="card">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div style={{
                                        width: '60px',
                                        height: '60px',
                                        borderRadius: 'var(--radius-md)',
                                        background: upload.status === 'Verified' ? 'var(--success-gradient)' : 'var(--warning-gradient)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '2rem',
                                        color: 'white'
                                    }}>
                                        ♻️
                                    </div>
                                    <div>
                                        <div className="font-semibold text-lg">{upload.type}</div>
                                        <div className="flex gap-4 mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                            <span>⚖️ {upload.weight}</span>
                                            <span>🕐 {upload.date}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className={`badge ${upload.status === 'Verified' ? 'badge-success' : 'badge-warning'}`}>
                                        {upload.status}
                                    </span>
                                    {upload.status === 'Verified' && (
                                        <div className="text-center">
                                            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Points Earned</div>
                                            <div className="font-bold text-xl" style={{ color: 'var(--success)' }}>+{upload.points}</div>
                                        </div>
                                    )}
                                    <button className="btn btn-sm btn-outline">View Details</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'leaderboard' && (
                <div>
                    <div className="card mb-6" style={{ background: 'var(--warning-gradient)', color: 'white' }}>
                        <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>🏆 Community Leaderboard</h3>
                        <p style={{ opacity: 0.9 }}>Top eco-warriors making a difference in waste management</p>
                    </div>

                    <div className="grid gap-3">
                        {leaderboard.map(entry => (
                            <div key={entry.rank} className="card" style={{
                                background: entry.rank <= 3 ? 'var(--primary-gradient)' : 'var(--surface)',
                                color: entry.rank <= 3 ? 'white' : 'var(--text-primary)'
                            }}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div style={{
                                            width: '50px',
                                            height: '50px',
                                            borderRadius: '50%',
                                            background: entry.rank <= 3 ? 'rgba(255,255,255,0.2)' : 'var(--bg-secondary)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '1.5rem',
                                            fontWeight: 'bold'
                                        }}>
                                            {entry.badge}
                                        </div>
                                        <div>
                                            <div className="font-semibold text-lg">{entry.name}</div>
                                            <div className="text-sm mt-1" style={{ opacity: entry.rank <= 3 ? 0.9 : 0.7 }}>
                                                📤 {entry.uploads} uploads • Rank #{entry.rank}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm" style={{ opacity: entry.rank <= 3 ? 0.9 : 0.7 }}>Total Points</div>
                                        <div className="font-bold text-2xl">{entry.points}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'rewards' && (
                <div>
                    <div className="card mb-6" style={{ background: 'var(--secondary-gradient)', color: 'white' }}>
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>🎁 Redeem Your Points</h3>
                                <p style={{ opacity: 0.9 }}>You have {userStats.points} points available</p>
                            </div>
                            <div className="text-right">
                                <div className="text-3xl font-bold">{userStats.points}</div>
                                <div style={{ opacity: 0.9 }}>Points</div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        {rewards.map(reward => {
                            const canRedeem = userStats.points >= reward.points;
                            return (
                                <div key={reward.id} className="card">
                                    <div className="text-center mb-4">
                                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎁</div>
                                        <div className="font-semibold text-lg mb-2">{reward.name}</div>
                                        <span className="badge badge-primary">{reward.type}</span>
                                    </div>
                                    <div className="text-center mb-4">
                                        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Required Points</div>
                                        <div className="font-bold text-2xl" style={{ color: 'var(--primary-500)' }}>
                                            {reward.points}
                                        </div>
                                    </div>
                                    <div className="text-center text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                                        {reward.available} rewards available
                                    </div>
                                    <button
                                        className={`btn ${canRedeem ? 'btn-primary' : 'btn-outline'}`}
                                        style={{ width: '100%' }}
                                        disabled={!canRedeem}
                                    >
                                        {canRedeem ? '✅ Redeem Now' : '🔒 Not Enough Points'}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default WasteModule;
