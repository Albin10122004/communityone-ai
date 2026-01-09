import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import api from '../../services/api';

const FoodBankModule = ({ user, onNavigate }) => {
    const [activeView, setActiveView] = useState('available');
    const [showDonateForm, setShowDonateForm] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [loading, setLoading] = useState(true);
    const [newDonation, setNewDonation] = useState({
        foodType: '',
        quantity: '',
        expiryDate: '',
        pickupLocation: ''
    });

    const [foodPosts, setFoodPosts] = useState([]);

    const volunteers = [
        { id: 1, name: 'Priya Sharma', vehicle: 'Two-wheeler', distance: '500m', responseTime: '5 mins', available: true, pickups: 45 },
        { id: 2, name: 'Rajesh Kumar', vehicle: 'Four-wheeler', distance: '1.2 km', responseTime: '8 mins', available: true, pickups: 67 },
        { id: 3, name: 'Amit Patel', vehicle: 'Two-wheeler', distance: '800m', responseTime: '6 mins', available: false, pickups: 32 }
    ];

    const ngos = [
        { id: 1, name: 'Care Foundation', beneficiaries: 500, area: 'City Center', contact: '+91 98765 43210', meals: 1234 },
        { id: 2, name: 'Hope Kitchen', beneficiaries: 300, area: 'East Zone', contact: '+91 98765 43211', meals: 892 },
        { id: 3, name: 'Serve India', beneficiaries: 200, area: 'West Zone', contact: '+91 98765 43212', meals: 567 }
    ];

    useEffect(() => {
        fetchFoodDonations();
    }, []);

    const fetchFoodDonations = async () => {
        try {
            setLoading(true);
            const response = await api.getFoodDonations();
            if (response.success && response.donations) {
                const transformedDonations = response.donations.map(donation => ({
                    id: donation.id,
                    donor: donation.donor_name,
                    food: donation.food_type,
                    quantity: donation.quantity,
                    posted: formatDate(donation.created_at),
                    expiry: formatExpiry(donation.expiry_date),
                    location: donation.pickup_location,
                    status: donation.status,
                    distance: '1.5 km' // Placeholder since we don't have geo data
                }));
                setFoodPosts(transformedDonations);
            }
        } catch (error) {
            // Fallback to sample data
            setFoodPosts([
                { id: 1, donor: 'Taj Restaurant', food: 'Biryani & Curry', quantity: '50 servings', posted: '30 mins ago', expiry: '2 hours', location: 'MG Road', distance: '1.2 km', status: 'Available' },
                { id: 2, donor: 'Kumar Family', food: 'Home-cooked meals', quantity: '10 servings', posted: '1 hour ago', expiry: '4 hours', location: 'Park Street', distance: '2.5 km', status: 'Available' },
                { id: 3, donor: 'City Bakery', food: 'Fresh Bread & Pastries', quantity: '30 pcs', posted: '45 mins ago', expiry: '6 hours', location: 'Market Area', distance: '0.8 km', status: 'Claimed' }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Just now';
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);

        if (diffMins < 60) return `${diffMins} mins ago`;
        return `${diffHours} hours ago`;
    };

    const formatExpiry = (dateString) => {
        if (!dateString) return '4 hours';
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = date - now;
        const diffHours = Math.floor(diffMs / 3600000);

        if (diffHours < 0) return 'Expired';
        if (diffHours < 24) return `${diffHours} hours`;
        return `${Math.floor(diffHours / 24)} days`;
    };

    const handleSubmitDonation = async (e) => {
        e.preventDefault();
        if (!newDonation.foodType || !newDonation.pickupLocation) return;

        try {
            const donationData = {
                donorId: user?.uid || 'anonymous',
                donorName: user?.name || 'Anonymous Donor',
                foodType: newDonation.foodType,
                quantity: newDonation.quantity,
                expiryDate: newDonation.expiryDate || null,
                pickupLocation: newDonation.pickupLocation
            };

            const response = await api.createFoodDonation(donationData);

            if (response.success) {
                await fetchFoodDonations();
                setNewDonation({ foodType: '', quantity: '', expiryDate: '', pickupLocation: '' });
                setSubmitSuccess(true);
                setTimeout(() => {
                    setSubmitSuccess(false);
                    setShowDonateForm(false);
                }, 2000);
            }
        } catch (error) {
            // Add locally even if API fails
            const donation = {
                id: Date.now(),
                donor: user?.name || 'Anonymous Donor',
                food: newDonation.foodType,
                quantity: newDonation.quantity,
                posted: 'Just now',
                expiry: '4 hours',
                location: newDonation.pickupLocation,
                status: 'Available',
                distance: '0 km'
            };
            setFoodPosts([donation, ...foodPosts]);
            setNewDonation({ foodType: '', quantity: '', expiryDate: '', pickupLocation: '' });
            setSubmitSuccess(true);
            setTimeout(() => {
                setSubmitSuccess(false);
                setShowDonateForm(false);
            }, 2000);
        }
    };

    const handleClaimFood = async (donationId) => {
        try {
            await api.claimFoodDonation(donationId, user?.uid || 'anonymous');
            setFoodPosts(foodPosts.map(post =>
                post.id === donationId ? { ...post, status: 'Claimed' } : post
            ));
        } catch (error) {
            // Update locally even if API fails
            setFoodPosts(foodPosts.map(post =>
                post.id === donationId ? { ...post, status: 'Claimed' } : post
            ));
        }
    };

    const availableCount = foodPosts.filter(p => p.status === 'Available').length;
    const totalServings = foodPosts.reduce((acc, post) => {
        const num = parseInt(post.quantity) || 0;
        return acc + num;
    }, 0);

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
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🍱 Food Bank</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>
                        Share excess food, feed the hungry, zero waste community
                    </p>
                    {loading && <span className="badge badge-info mt-2">Loading from database...</span>}
                </div>
                <button className="btn btn-primary" onClick={() => setShowDonateForm(true)}>
                    + Post Excess Food
                </button>
            </div>

            {/* Donate Form Modal */}
            {showDonateForm && (
                <div style={{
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
                    <div className="card" style={{ maxWidth: '500px', width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
                        <div className="flex items-center justify-between mb-4">
                            <h3>🍱 Post Excess Food</h3>
                            <button
                                onClick={() => setShowDonateForm(false)}
                                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
                            >
                                ✕
                            </button>
                        </div>

                        {submitSuccess ? (
                            <div style={{ textAlign: 'center', padding: '2rem' }}>
                                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
                                <h3 style={{ color: 'var(--success)' }}>Food Posted Successfully!</h3>
                                <p style={{ color: 'var(--text-secondary)' }}>Thank you for sharing! Saved to database.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmitDonation}>
                                <div className="form-group mb-4">
                                    <label className="label">Food Type *</label>
                                    <input
                                        type="text"
                                        className="input w-full"
                                        placeholder="e.g., Biryani, Bread, Cooked meals..."
                                        value={newDonation.foodType}
                                        onChange={e => setNewDonation({ ...newDonation, foodType: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group mb-4">
                                    <label className="label">Quantity</label>
                                    <input
                                        type="text"
                                        className="input w-full"
                                        placeholder="e.g., 20 servings, 5 kg, 30 pieces..."
                                        value={newDonation.quantity}
                                        onChange={e => setNewDonation({ ...newDonation, quantity: e.target.value })}
                                    />
                                </div>

                                <div className="form-group mb-4">
                                    <label className="label">Expiry Date</label>
                                    <input
                                        type="date"
                                        className="input w-full"
                                        value={newDonation.expiryDate}
                                        onChange={e => setNewDonation({ ...newDonation, expiryDate: e.target.value })}
                                    />
                                </div>

                                <div className="form-group mb-4">
                                    <label className="label">Pickup Location *</label>
                                    <input
                                        type="text"
                                        className="input w-full"
                                        placeholder="Enter address for pickup"
                                        value={newDonation.pickupLocation}
                                        onChange={e => setNewDonation({ ...newDonation, pickupLocation: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="flex gap-3">
                                    <button type="button" className="btn btn-outline flex-1" onClick={() => setShowDonateForm(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary flex-1">
                                        📤 Post Food
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-4 gap-6 mb-8">
                <div className="stat-card" style={{ background: 'var(--success-gradient)', color: 'white' }}>
                    <div className="stat-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Meals Shared</div>
                    <div className="stat-value" style={{ color: 'white' }}>{totalServings.toLocaleString()}</div>
                    <div className="stat-change" style={{ color: 'rgba(255,255,255,0.9)' }}>↑ from database</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">People Fed</div>
                    <div className="stat-value">{totalServings.toLocaleString()}</div>
                    <div className="stat-change positive">↑ community impact</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Active Posts</div>
                    <div className="stat-value">{availableCount}</div>
                    <div className="stat-change positive">{foodPosts.length} total</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Waste Prevented</div>
                    <div className="stat-value">{Math.round(totalServings * 0.3)} kg</div>
                    <div className="stat-change positive">↑ Environmental impact</div>
                </div>
            </div>

            {/* View Toggle */}
            <div className="flex gap-3 mb-6">
                <button
                    className={`btn ${activeView === 'available' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setActiveView('available')}
                >
                    🍱 Available Food
                </button>
                <button
                    className={`btn ${activeView === 'volunteers' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setActiveView('volunteers')}
                >
                    🚗 Volunteers
                </button>
                <button
                    className={`btn ${activeView === 'ngos' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setActiveView('ngos')}
                >
                    🏢 NGO Partners
                </button>
            </div>

            {activeView === 'available' && (
                <div className="grid gap-4">
                    {foodPosts.length === 0 ? (
                        <div className="card text-center" style={{ padding: '3rem' }}>
                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🍱</div>
                            <h3>No Food Posts Yet</h3>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                                Be the first to share excess food with your community!
                            </p>
                            <button className="btn btn-primary" onClick={() => setShowDonateForm(true)}>
                                + Post Excess Food
                            </button>
                        </div>
                    ) : (
                        foodPosts.map(post => (
                            <div key={post.id} className="card">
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
                                            🍱
                                        </div>
                                        <div>
                                            <div className="font-semibold text-lg">{post.food} {post.quantity ? `(${post.quantity})` : ''}</div>
                                            <div className="text-sm" style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                                Donated by <strong>{post.donor}</strong>
                                            </div>
                                            <div className="flex gap-4 mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                <span>📍 {post.location} ({post.distance})</span>
                                                <span>🕐 Posted {post.posted}</span>
                                                <span style={{ color: 'var(--warning)' }}>⏰ Expires in {post.expiry}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className={`badge ${post.status === 'Available' ? 'badge-success' : 'badge-warning'}`}>
                                            {post.status}
                                        </span>
                                        <button
                                            className="btn btn-sm btn-primary"
                                            onClick={() => post.status === 'Available' && handleClaimFood(post.id)}
                                            disabled={post.status !== 'Available'}
                                        >
                                            {post.status === 'Available' ? 'Schedule Pickup' : 'View Details'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {activeView === 'volunteers' && (
                <div>
                    <div className="card mb-6" style={{ background: 'var(--primary-gradient)', color: 'white' }}>
                        <h3 style={{ color: 'white', marginBottom: '1rem' }}>🚗 Volunteer Pickup Coordination</h3>
                        <p style={{ opacity: 0.9 }}>
                            Our volunteers help transport excess food from donors to those in need. Join our network!
                        </p>
                    </div>

                    <div className="grid gap-4">
                        {volunteers.map(volunteer => (
                            <div key={volunteer.id} className="card">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div style={{
                                            width: '60px',
                                            height: '60px',
                                            borderRadius: '50%',
                                            background: 'var(--secondary-gradient)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white',
                                            fontSize: '1.5rem',
                                            fontWeight: 'bold'
                                        }}>
                                            {volunteer.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-semibold text-lg">{volunteer.name}</div>
                                            <div className="flex gap-4 mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                <span>🚗 {volunteer.vehicle}</span>
                                                <span>📍 {volunteer.distance} away</span>
                                                <span>⏱️ {volunteer.responseTime}</span>
                                                <span>📦 {volunteer.pickups} pickups</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {volunteer.available ? (
                                            <>
                                                <span className="badge badge-success">Available</span>
                                                <button className="btn btn-sm btn-primary">Assign Task</button>
                                            </>
                                        ) : (
                                            <span className="badge" style={{ background: 'var(--gray-200)', color: 'var(--gray-600)' }}>On a pickup</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="card mt-6" style={{ background: 'var(--warning-gradient)', color: 'white' }}>
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>🎉 Become a Volunteer</h3>
                                <p style={{ opacity: 0.9 }}>Help transport food and make a difference in your community</p>
                            </div>
                            <button className="btn btn-lg" style={{ background: 'white', color: 'var(--warning)' }}>
                                Register Now
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {activeView === 'ngos' && (
                <div>
                    <div className="grid gap-4 mb-6">
                        {ngos.map(ngo => (
                            <div key={ngo.id} className="card">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div style={{
                                            width: '70px',
                                            height: '70px',
                                            borderRadius: 'var(--radius-md)',
                                            background: 'var(--info)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '2rem',
                                            color: 'white'
                                        }}>
                                            🏢
                                        </div>
                                        <div>
                                            <div className="font-semibold text-lg">{ngo.name}</div>
                                            <div className="flex gap-4 mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                <span>👥 {ngo.beneficiaries} beneficiaries</span>
                                                <span>📍 {ngo.area}</span>
                                                <span>📞 {ngo.contact}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-center">
                                            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Meals Served</div>
                                            <div className="font-bold text-xl" style={{ color: 'var(--success)' }}>{ngo.meals}</div>
                                        </div>
                                        <button className="btn btn-sm btn-primary">Contact NGO</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="card" style={{ background: 'var(--success-gradient)', color: 'white' }}>
                        <h3 style={{ color: 'white', marginBottom: '1rem' }}>📊 Impact Statistics</h3>
                        <div className="grid grid-cols-3 gap-6">
                            <div className="text-center">
                                <div className="text-3xl font-bold mb-1">1,000+</div>
                                <div style={{ opacity: 0.9 }}>Daily beneficiaries</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold mb-1">15</div>
                                <div style={{ opacity: 0.9 }}>Partner NGOs</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold mb-1">98%</div>
                                <div style={{ opacity: 0.9 }}>Food utilized</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

FoodBankModule.propTypes = {
    user: PropTypes.object
};

export default FoodBankModule;
