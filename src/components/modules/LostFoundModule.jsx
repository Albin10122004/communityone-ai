import { useState, useEffect } from 'react';
import api from '../../services/api';

const LostFoundModule = ({ user, onNavigate }) => {
    const [activeTab, setActiveTab] = useState('lost');
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportType, setReportType] = useState('lost');
    const [selectedItem, setSelectedItem] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showMatchModal, setShowMatchModal] = useState(false);
    const [matches, setMatches] = useState([]);
    const [stats, setStats] = useState({ lost: 0, found: 0, reunited: 0, active: 0 });
    const [formData, setFormData] = useState({
        category: '',
        title: '',
        description: '',
        brand: '',
        color: '',
        location: '',
        locationDetails: '',
        contactPhone: '',
        contactEmail: ''
    });

    // Item categories for lost and found
    const categories = [
        'Mobile Phone', 'Wallet', 'Keys', 'Bag', 'Watch', 'Jewelry',
        'Documents', 'Laptop', 'Tablet', 'Glasses', 'Clothing', 'Pet', 'Other'
    ];

    // Load items and stats
    useEffect(() => {
        loadItems();
        loadStats();
    }, []);

    const loadItems = async () => {
        setLoading(true);
        try {
            const response = await api.getLostFoundItems();
            if (response.success) {
                setItems(response.items);
            }
        } catch (error) {
            console.error('Failed to load items:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadStats = async () => {
        try {
            const response = await api.getStats();
            if (response.success && response.stats.lostFound) {
                setStats(response.stats.lostFound);
            }
        } catch (error) {
            console.error('Failed to load stats:', error);
        }
    };

    // Filter items by type and status
    const lostItems = items.filter(item => item.item_type === 'lost' && item.status === 'Active');
    const foundItems = items.filter(item => item.item_type === 'found' && item.status === 'Active');
    const matchedItems = items.filter(item => item.status === 'Resolved' || item.status === 'Matched');

    // Handle form input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Open report modal
    const openReportModal = (type) => {
        setReportType(type);
        setFormData({
            category: '',
            title: '',
            description: '',
            brand: '',
            color: '',
            location: '',
            locationDetails: '',
            contactPhone: '',
            contactEmail: ''
        });
        setShowReportModal(true);
    };

    // Submit report
    const handleSubmitReport = async (e) => {
        e.preventDefault();
        try {
            const itemData = {
                reporterId: user?.uid || 'demo-user',
                reporterName: user?.name || 'Demo User',
                itemType: reportType,
                ...formData
            };

            const response = await api.createLostFoundItem(itemData);
            if (response.success) {
                setShowReportModal(false);
                loadItems();
                loadStats();
                alert(`${reportType === 'lost' ? 'Lost' : 'Found'} item reported successfully!`);
            }
        } catch (error) {
            console.error('Failed to report item:', error);
            alert('Failed to report item. Please try again.');
        }
    };

    // View item details
    const viewItemDetails = async (item) => {
        setSelectedItem(item);
        setShowDetailModal(true);
    };

    // View potential matches
    const viewMatches = async (item) => {
        setSelectedItem(item);
        try {
            const response = await api.getLostFoundMatches(item.id);
            if (response.success) {
                setMatches(response.matches);
            }
        } catch (error) {
            console.error('Failed to load matches:', error);
            setMatches([]);
        }
        setShowMatchModal(true);
    };

    // Confirm match
    const confirmMatch = async (matchId, confidence) => {
        try {
            await api.matchLostFoundItem(selectedItem.id, matchId, confidence);
            await api.matchLostFoundItem(matchId, selectedItem.id, confidence);
            setShowMatchModal(false);
            loadItems();
            loadStats();
            alert('Items matched successfully! Please contact each other to arrange pickup.');
        } catch (error) {
            console.error('Failed to confirm match:', error);
            alert('Failed to confirm match. Please try again.');
        }
    };

    // Mark as resolved/reunited
    const markAsResolved = async (itemId) => {
        try {
            await api.resolveLostFoundItem(itemId);
            setShowDetailModal(false);
            loadItems();
            loadStats();
            alert('Item marked as reunited! 🎉');
        } catch (error) {
            console.error('Failed to resolve item:', error);
            alert('Failed to update status. Please try again.');
        }
    };

    // Delete item
    const deleteItem = async (itemId) => {
        if (!confirm('Are you sure you want to delete this item?')) return;
        try {
            await api.deleteLostFoundItem(itemId);
            setShowDetailModal(false);
            loadItems();
            loadStats();
            alert('Item deleted successfully.');
        } catch (error) {
            console.error('Failed to delete item:', error);
            alert('Failed to delete item. Please try again.');
        }
    };

    // Contact finder/reporter
    const contactPerson = (item) => {
        const phone = item.contact_phone;
        const email = item.contact_email;

        if (phone) {
            window.open(`tel:${phone}`, '_self');
        } else if (email) {
            window.open(`mailto:${email}`, '_self');
        } else {
            alert('No contact information available.');
        }
    };

    // Format date
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffHours / 24);

        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        return date.toLocaleDateString();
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
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🧳 Lost & Found</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>
                        AI-assisted matching to reunite lost items with owners
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        className="btn btn-secondary"
                        onClick={() => openReportModal('lost')}
                    >
                        📢 Report Lost Item
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={() => openReportModal('found')}
                    >
                        ✅ Report Found Item
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-6 mb-8">
                <div className="stat-card" style={{ background: 'var(--danger-gradient)', color: 'white' }}>
                    <div className="stat-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Lost Items</div>
                    <div className="stat-value" style={{ color: 'white' }}>{stats.lost || lostItems.length}</div>
                    <div className="stat-change" style={{ color: 'rgba(255,255,255,0.9)' }}>↑ from database</div>
                </div>
                <div className="stat-card" style={{ background: 'var(--success-gradient)', color: 'white' }}>
                    <div className="stat-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Found Items</div>
                    <div className="stat-value" style={{ color: 'white' }}>{stats.found || foundItems.length}</div>
                    <div className="stat-change" style={{ color: 'rgba(255,255,255,0.9)' }}>waiting for claim</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Successfully Reunited</div>
                    <div className="stat-value">{stats.reunited || matchedItems.length}</div>
                    <div className="stat-change positive">↑ community impact</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Active Listings</div>
                    <div className="stat-value">{stats.active || (lostItems.length + foundItems.length)}</div>
                    <div className="stat-change positive">AI matching active</div>
                </div>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="card mb-6" style={{ textAlign: 'center', padding: '2rem' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
                    <p>Loading items from database...</p>
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 mb-6" style={{ borderBottom: '2px solid var(--border-color)' }}>
                {['lost', 'found', 'matched'].map(tab => (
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
                        {tab === 'lost' ? '🔍 Lost' : tab === 'found' ? '✅ Found' : '🎉 Reunited'} Items
                        <span className="badge badge-info ml-2" style={{ marginLeft: '0.5rem' }}>
                            {tab === 'lost' ? lostItems.length : tab === 'found' ? foundItems.length : matchedItems.length}
                        </span>
                    </button>
                ))}
            </div>

            {/* Lost Items Tab */}
            {activeTab === 'lost' && (
                <div className="grid gap-4">
                    {lostItems.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
                            <h3>No Lost Items Reported</h3>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                Report a lost item to get started with AI-powered matching
                            </p>
                            <button
                                className="btn btn-primary mt-4"
                                onClick={() => openReportModal('lost')}
                                style={{ marginTop: '1rem' }}
                            >
                                📢 Report Lost Item
                            </button>
                        </div>
                    ) : (
                        lostItems.map(item => (
                            <div key={item.id} className="card">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div style={{
                                            width: '70px',
                                            height: '70px',
                                            borderRadius: 'var(--radius-md)',
                                            background: 'var(--danger-gradient)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '2rem',
                                            color: 'white'
                                        }}>
                                            🔍
                                        </div>
                                        <div>
                                            <div className="font-semibold text-lg">{item.title}</div>
                                            <div className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                                                {item.category} {item.brand && `• ${item.brand}`} {item.color && `• ${item.color}`}
                                            </div>
                                            <div className="flex gap-4 mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                <span>📍 {item.location}</span>
                                                <span>🕐 {formatDate(item.created_at)}</span>
                                                <span>👤 {item.reporter_name}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button
                                            className="btn btn-sm btn-secondary"
                                            onClick={() => viewMatches(item)}
                                        >
                                            🤖 Find Matches
                                        </button>
                                        <button
                                            className="btn btn-sm btn-primary"
                                            onClick={() => viewItemDetails(item)}
                                        >
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Found Items Tab */}
            {activeTab === 'found' && (
                <div className="grid gap-4">
                    {foundItems.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
                            <h3>No Found Items Reported</h3>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                Found something? Report it to help reunite it with its owner!
                            </p>
                            <button
                                className="btn btn-primary mt-4"
                                onClick={() => openReportModal('found')}
                                style={{ marginTop: '1rem' }}
                            >
                                ✅ Report Found Item
                            </button>
                        </div>
                    ) : (
                        foundItems.map(item => (
                            <div key={item.id} className="card">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div style={{
                                            width: '70px',
                                            height: '70px',
                                            borderRadius: 'var(--radius-md)',
                                            background: 'var(--success-gradient)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '2rem',
                                            color: 'white'
                                        }}>
                                            ✅
                                        </div>
                                        <div>
                                            <div className="font-semibold text-lg">{item.title}</div>
                                            <div className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                                                {item.category} {item.brand && `• ${item.brand}`} {item.color && `• ${item.color}`}
                                            </div>
                                            <div className="flex gap-4 mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                <span>📍 Found at {item.location}</span>
                                                <span>🕐 {formatDate(item.created_at)}</span>
                                                <span>👤 Found by {item.reporter_name}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button
                                            className="btn btn-sm btn-secondary"
                                            onClick={() => contactPerson(item)}
                                        >
                                            📞 Contact Finder
                                        </button>
                                        <button
                                            className="btn btn-sm btn-primary"
                                            onClick={() => viewItemDetails(item)}
                                        >
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Matched/Reunited Items Tab */}
            {activeTab === 'matched' && (
                <div>
                    <div className="card mb-6" style={{ background: 'var(--success-gradient)', color: 'white' }}>
                        <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>🎉 Successfully Matched Items</h3>
                        <p style={{ opacity: 0.9 }}>Items that have been reunited with their owners</p>
                    </div>

                    {matchedItems.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎯</div>
                            <h3>No Items Reunited Yet</h3>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                When lost and found items are matched, they will appear here!
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {matchedItems.map(item => (
                                <div key={item.id} className="card" style={{ borderLeft: '5px solid var(--success)' }}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div style={{ fontSize: '2.5rem' }}>🎉</div>
                                            <div>
                                                <div className="font-semibold text-lg">{item.title}</div>
                                                <div className="flex gap-4 mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                    <span>📦 {item.category}</span>
                                                    <span>👤 {item.reporter_name}</span>
                                                    <span>📍 {item.location}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className="badge badge-success">Reunited</span>
                                            <div className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>
                                                {formatDate(item.resolved_at || item.updated_at)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Community Impact Card */}
                    <div className="card mt-6" style={{ background: 'var(--warning-gradient)', color: 'white' }}>
                        <div className="text-center">
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🌟</div>
                            <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>Community Impact</h3>
                            <div className="grid grid-cols-3 gap-6 mt-4">
                                <div>
                                    <div className="text-3xl font-bold mb-1">{stats.reunited || matchedItems.length}</div>
                                    <div style={{ opacity: 0.9 }}>Items Reunited</div>
                                </div>
                                <div>
                                    <div className="text-3xl font-bold mb-1">{items.length > 0 ? Math.round((matchedItems.length / items.length) * 100) : 0}%</div>
                                    <div style={{ opacity: 0.9 }}>Success Rate</div>
                                </div>
                                <div>
                                    <div className="text-3xl font-bold mb-1">24 hrs</div>
                                    <div style={{ opacity: 0.9 }}>Avg Match Time</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Report Item Modal */}
            {showReportModal && (
                <div className="modal-overlay" style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ width: '90%', maxWidth: '600px', maxHeight: '90vh', overflow: 'auto' }}>
                        <div className="flex items-center justify-between mb-6">
                            <h3>
                                {reportType === 'lost' ? '📢 Report Lost Item' : '✅ Report Found Item'}
                            </h3>
                            <button
                                className="btn btn-ghost"
                                onClick={() => setShowReportModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmitReport}>
                            <div className="grid gap-4">
                                <div>
                                    <label className="block mb-2 font-semibold">Category *</label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        required
                                        className="input"
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                                    >
                                        <option value="">Select category...</option>
                                        {categories.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block mb-2 font-semibold">Title *</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        placeholder="e.g., Black iPhone 13 Pro"
                                        required
                                        className="input"
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block mb-2 font-semibold">Brand</label>
                                        <input
                                            type="text"
                                            name="brand"
                                            value={formData.brand}
                                            onChange={handleInputChange}
                                            placeholder="e.g., Apple, Samsung"
                                            className="input"
                                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                                        />
                                    </div>
                                    <div>
                                        <label className="block mb-2 font-semibold">Color</label>
                                        <input
                                            type="text"
                                            name="color"
                                            value={formData.color}
                                            onChange={handleInputChange}
                                            placeholder="e.g., Black, Blue"
                                            className="input"
                                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block mb-2 font-semibold">Description</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        placeholder="Provide additional details about the item..."
                                        rows="3"
                                        className="input"
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', resize: 'vertical' }}
                                    />
                                </div>

                                <div>
                                    <label className="block mb-2 font-semibold">Location *</label>
                                    <input
                                        type="text"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleInputChange}
                                        placeholder={reportType === 'lost' ? "Where did you lose it?" : "Where did you find it?"}
                                        required
                                        className="input"
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                                    />
                                </div>

                                <div>
                                    <label className="block mb-2 font-semibold">Location Details</label>
                                    <input
                                        type="text"
                                        name="locationDetails"
                                        value={formData.locationDetails}
                                        onChange={handleInputChange}
                                        placeholder="e.g., Near the fountain, 2nd floor"
                                        className="input"
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block mb-2 font-semibold">Contact Phone</label>
                                        <input
                                            type="tel"
                                            name="contactPhone"
                                            value={formData.contactPhone}
                                            onChange={handleInputChange}
                                            placeholder="+91 98765 43210"
                                            className="input"
                                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                                        />
                                    </div>
                                    <div>
                                        <label className="block mb-2 font-semibold">Contact Email</label>
                                        <input
                                            type="email"
                                            name="contactEmail"
                                            value={formData.contactEmail}
                                            onChange={handleInputChange}
                                            placeholder="your@email.com"
                                            className="input"
                                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    className="btn btn-secondary flex-1"
                                    onClick={() => setShowReportModal(false)}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary flex-1">
                                    {reportType === 'lost' ? '📢 Report Lost Item' : '✅ Report Found Item'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Item Detail Modal */}
            {showDetailModal && selectedItem && (
                <div className="modal-overlay" style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ width: '90%', maxWidth: '500px' }}>
                        <div className="flex items-center justify-between mb-6">
                            <h3>
                                {selectedItem.item_type === 'lost' ? '🔍' : '✅'} Item Details
                            </h3>
                            <button
                                className="btn btn-ghost"
                                onClick={() => setShowDetailModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="grid gap-4">
                            <div>
                                <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>Title</label>
                                <div className="font-semibold text-lg">{selectedItem.title}</div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>Category</label>
                                    <div>{selectedItem.category}</div>
                                </div>
                                <div>
                                    <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>Status</label>
                                    <div>
                                        <span className={`badge ${selectedItem.status === 'Active' ? 'badge-info' : 'badge-success'}`}>
                                            {selectedItem.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            {selectedItem.brand && (
                                <div>
                                    <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>Brand</label>
                                    <div>{selectedItem.brand}</div>
                                </div>
                            )}
                            {selectedItem.color && (
                                <div>
                                    <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>Color</label>
                                    <div>{selectedItem.color}</div>
                                </div>
                            )}
                            {selectedItem.description && (
                                <div>
                                    <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>Description</label>
                                    <div>{selectedItem.description}</div>
                                </div>
                            )}
                            <div>
                                <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>Location</label>
                                <div>📍 {selectedItem.location}</div>
                                {selectedItem.location_details && (
                                    <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{selectedItem.location_details}</div>
                                )}
                            </div>
                            <div>
                                <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>Reported By</label>
                                <div>👤 {selectedItem.reporter_name}</div>
                            </div>
                            <div>
                                <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>Contact</label>
                                <div className="flex gap-4">
                                    {selectedItem.contact_phone && <span>📞 {selectedItem.contact_phone}</span>}
                                    {selectedItem.contact_email && <span>📧 {selectedItem.contact_email}</span>}
                                </div>
                            </div>
                            <div>
                                <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>Reported On</label>
                                <div>🕐 {formatDate(selectedItem.created_at)}</div>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                className="btn btn-secondary"
                                onClick={() => contactPerson(selectedItem)}
                            >
                                📞 Contact
                            </button>
                            <button
                                className="btn btn-success flex-1"
                                onClick={() => markAsResolved(selectedItem.id)}
                            >
                                🎉 Mark as Reunited
                            </button>
                            <button
                                className="btn btn-danger"
                                onClick={() => deleteItem(selectedItem.id)}
                                style={{ background: 'var(--danger)', color: 'white' }}
                            >
                                🗑️
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Match Modal */}
            {showMatchModal && selectedItem && (
                <div className="modal-overlay" style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ width: '90%', maxWidth: '600px', maxHeight: '80vh', overflow: 'auto' }}>
                        <div className="flex items-center justify-between mb-6">
                            <h3>🤖 AI-Detected Potential Matches</h3>
                            <button
                                className="btn btn-ghost"
                                onClick={() => setShowMatchModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="mb-4 p-4" style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
                            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Looking for matches for:</div>
                            <div className="font-semibold">{selectedItem.title}</div>
                            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                {selectedItem.category} • {selectedItem.location}
                            </div>
                        </div>

                        {matches.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '2rem' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔎</div>
                                <h4>No Potential Matches Found</h4>
                                <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                    We'll notify you when a potential match is found!
                                </p>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {matches.map(match => (
                                    <div key={match.id} className="p-4" style={{
                                        background: 'var(--bg-secondary)',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border-color)'
                                    }}>
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <div className="font-semibold">{match.title}</div>
                                                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                    {match.category} {match.brand && `• ${match.brand}`} {match.color && `• ${match.color}`}
                                                </div>
                                                <div className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                                                    📍 {match.location} • 👤 {match.reporter_name}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-bold" style={{
                                                    color: match.confidence >= 90 ? 'var(--success)' :
                                                        match.confidence >= 75 ? 'var(--warning)' : 'var(--text-secondary)'
                                                }}>
                                                    {match.confidence}% Match
                                                </div>
                                                <button
                                                    className="btn btn-sm btn-success mt-2"
                                                    onClick={() => confirmMatch(match.id, match.confidence)}
                                                >
                                                    ✓ This is it!
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex justify-end mt-6">
                            <button
                                className="btn btn-secondary"
                                onClick={() => setShowMatchModal(false)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LostFoundModule;
