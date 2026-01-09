import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

const BloodModule = ({ user, onNavigate }) => {
    const [activeTab, setActiveTab] = useState('donors');
    const [donors, setDonors] = useState([]);
    const [requests, setRequests] = useState([]);
    const [camps, setCamps] = useState([]);
    const [showDonorModal, setShowDonorModal] = useState(false);
    const [showRequestModal, setShowRequestModal] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);
    const [selectedDonor, setSelectedDonor] = useState(null);
    const [loading, setLoading] = useState(false);

    const API_URL = 'http://localhost:3001/api';

    const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

    // Fetch data on component mount
    useEffect(() => {
        fetchDonors();
        fetchRequests();
        fetchCamps();
    }, []);

    const fetchDonors = async () => {
        try {
            const response = await fetch(`${API_URL}/blood-donors`);
            const data = await response.json();
            if (data.success) {
                setDonors(data.donors);
            }
        } catch (error) {
            console.error('Error fetching donors:', error);
        }
    };

    const fetchRequests = async () => {
        try {
            const response = await fetch(`${API_URL}/blood-requests`);
            const data = await response.json();
            if (data.success) {
                setRequests(data.requests);
            }
        } catch (error) {
            console.error('Error fetching requests:', error);
        }
    };

    const fetchCamps = async () => {
        try {
            const response = await fetch(`${API_URL}/blood-camps`);
            const data = await response.json();
            if (data.success) {
                setCamps(data.camps);
            }
        } catch (error) {
            console.error('Error fetching camps:', error);
        }
    };

    const handleRegisterDonor = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.target);

        try {
            const response = await fetch(`${API_URL}/blood-donors`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user?.uid || 'guest',
                    name: formData.get('name'),
                    bloodType: formData.get('bloodType'),
                    phone: formData.get('phone'),
                    email: formData.get('email'),
                    location: formData.get('location'),
                })
            });

            const data = await response.json();
            if (data.success) {
                alert('Successfully registered as blood donor!');
                setShowDonorModal(false);
                fetchDonors();
            }
        } catch (error) {
            console.error('Error registering donor:', error);
            alert('Failed to register as donor');
        } finally {
            setLoading(false);
        }
    };

    const handleRequestBlood = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.target);

        try {
            const response = await fetch(`${API_URL}/blood-requests`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    requesterId: user?.uid || 'guest',
                    requesterName: formData.get('name'),
                    bloodType: formData.get('bloodType'),
                    units: parseInt(formData.get('units')),
                    urgency: formData.get('urgency'),
                    hospital: formData.get('hospital'),
                    location: formData.get('location'),
                    contactPhone: formData.get('phone'),
                    contactEmail: formData.get('email'),
                })
            });

            const data = await response.json();
            if (data.success) {
                alert('Blood request submitted successfully!');
                setShowRequestModal(false);
                fetchRequests();
            }
        } catch (error) {
            console.error('Error requesting blood:', error);
            alert('Failed to submit blood request');
        } finally {
            setLoading(false);
        }
    };

    const handleContactDonor = (donor) => {
        setSelectedDonor(donor);
        setShowContactModal(true);
    };

    const handleRespondToRequest = async (requestId) => {
        if (!user) {
            alert('Please login to respond to requests');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/blood-requests/${requestId}/respond`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fulfilledBy: user.uid })
            });

            const data = await response.json();
            if (data.success) {
                alert('Thank you for responding! The requester will contact you soon.');
                fetchRequests();
            }
        } catch (error) {
            console.error('Error responding to request:', error);
            alert('Failed to respond to request');
        }
    };

    const handleRegisterForCamp = async (campId) => {
        try {
            const response = await fetch(`${API_URL}/blood-camps/${campId}/register`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' }
            });

            const data = await response.json();
            if (data.success) {
                alert('Successfully registered for the camp!');
                fetchCamps();
            }
        } catch (error) {
            console.error('Error registering for camp:', error);
            alert('Failed to register for camp');
        }
    };

    const calculateDistance = () => {
        return (Math.random() * 5 + 0.5).toFixed(1) + ' km';
    };

    const calculateLastDonation = (lastDonationDate) => {
        if (!lastDonationDate) return 'Never';
        const days = Math.floor((new Date() - new Date(lastDonationDate)) / (1000 * 60 * 60 * 24));
        return `${days} days ago`;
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
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🩸 Blood Donation</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>
                        Save lives through community blood donation network
                    </p>
                </div>
                <div className="flex gap-3">
                    <button className="btn btn-secondary" onClick={() => setShowRequestModal(true)}>
                        📢 Request Blood
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowDonorModal(true)}>
                        🩸 Register as Donor
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-6 mb-8">
                <div className="stat-card" style={{ background: 'var(--danger-gradient)', color: 'white' }}>
                    <div className="stat-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Total Donors</div>
                    <div className="stat-value" style={{ color: 'white' }}>{donors.length}</div>
                    <div className="stat-change" style={{ color: 'rgba(255,255,255,0.9)' }}>Available now</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Lives Saved</div>
                    <div className="stat-value">6,789</div>
                    <div className="stat-change positive">↑ +234 this year</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Active Requests</div>
                    <div className="stat-value">{requests.length}</div>
                    <div className="stat-change negative">{requests.filter(r => r.urgency === 'Critical').length} critical</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Upcoming Camps</div>
                    <div className="stat-value">{camps.length}</div>
                    <div className="stat-change positive">Register now</div>
                </div>
            </div>

            {/* Blood Group Availability */}
            <div className="card mb-6">
                <h3 className="mb-4">🩸 Blood Group Availability</h3>
                <div className="grid grid-cols-8 gap-3">
                    {bloodGroups.map(group => {
                        const count = donors.filter(d => d.blood_type === group).length;
                        const isLow = count < 3;
                        return (
                            <div
                                key={group}
                                className="text-center p-4"
                                style={{
                                    background: isLow ? 'var(--danger-gradient)' : 'var(--success-gradient)',
                                    color: 'white',
                                    borderRadius: 'var(--radius-lg)'
                                }}
                            >
                                <div className="font-bold text-xl mb-1">{group}</div>
                                <div className="text-sm">{count} donors</div>
                                <div className="text-xs mt-1" style={{ opacity: 0.9 }}>
                                    {isLow ? '⚠️ Low' : '✓ Good'}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6" style={{ borderBottom: '2px solid var(--border-color)' }}>
                {['donors', 'requests', 'camps'].map(tab => (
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

            {activeTab === 'donors' && (
                <div className="grid gap-4">
                    {donors.length === 0 ? (
                        <div className="card text-center py-8">
                            <p style={{ color: 'var(--text-secondary)' }}>No donors available. Be the first to register!</p>
                        </div>
                    ) : (
                        donors.map(donor => (
                            <div key={donor.id} className="card">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div style={{
                                            width: '60px',
                                            height: '60px',
                                            borderRadius: '50%',
                                            background: 'var(--danger-gradient)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white',
                                            fontSize: '1.5rem',
                                            fontWeight: 'bold'
                                        }}>
                                            {donor.blood_type}
                                        </div>
                                        <div>
                                            <div className="font-semibold text-lg">{donor.name}</div>
                                            <div className="flex gap-4 mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                <span>📍 {calculateDistance()}</span>
                                                <span>🩸 {donor.total_donations} donations</span>
                                                <span>🕐 Last: {calculateLastDonation(donor.last_donation_date)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {donor.available ? (
                                            <>
                                                <span className="badge badge-success">Available</span>
                                                <button
                                                    className="btn btn-sm btn-primary"
                                                    onClick={() => handleContactDonor(donor)}
                                                >
                                                    Contact Donor
                                                </button>
                                            </>
                                        ) : (
                                            <span className="badge" style={{ background: 'var(--gray-200)', color: 'var(--gray-600)' }}>
                                                Not Available
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {activeTab === 'requests' && (
                <div className="grid gap-4">
                    {requests.length === 0 ? (
                        <div className="card text-center py-8">
                            <p style={{ color: 'var(--text-secondary)' }}>No active blood requests</p>
                        </div>
                    ) : (
                        requests.map(request => (
                            <div key={request.id} className="card" style={{
                                borderLeft: `5px solid ${request.urgency === 'Critical' ? 'var(--danger)' :
                                    request.urgency === 'Urgent' ? 'var(--warning)' : 'var(--info)'
                                    }`
                            }}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div style={{
                                            width: '70px',
                                            height: '70px',
                                            borderRadius: 'var(--radius-md)',
                                            background: request.urgency === 'Critical'
                                                ? 'var(--danger-gradient)'
                                                : 'var(--warning-gradient)',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white'
                                        }}>
                                            <div className="font-bold text-2xl">{request.blood_type}</div>
                                            <div className="text-xs">{request.units} units</div>
                                        </div>
                                        <div>
                                            <div className="font-semibold text-lg">{request.hospital}</div>
                                            <div className="flex gap-4 mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                <span>📍 {request.location || 'Location not specified'}</span>
                                                <span>🕐 Requested {new Date(request.created_at).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className={`badge ${request.urgency === 'Critical' ? 'badge-danger' :
                                            request.urgency === 'Urgent' ? 'badge-warning' : 'badge-info'
                                            }`}>
                                            {request.urgency}
                                        </span>
                                        <button
                                            className="btn btn-sm btn-primary"
                                            onClick={() => handleRespondToRequest(request.id)}
                                        >
                                            Respond
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {activeTab === 'camps' && (
                <div className="grid grid-cols-2 gap-6">
                    {camps.length === 0 ? (
                        <div className="card text-center py-8 col-span-2">
                            <p style={{ color: 'var(--text-secondary)' }}>No upcoming blood donation camps</p>
                        </div>
                    ) : (
                        camps.map(camp => (
                            <div key={camp.id} className="card" style={{ background: 'var(--primary-gradient)', color: 'white' }}>
                                <h3 style={{ color: 'white', marginBottom: '1rem' }}>🏥 {camp.camp_name}</h3>
                                <div className="mb-4">
                                    <div className="flex justify-between mb-3">
                                        <span>📅 Date</span>
                                        <span className="font-semibold">{new Date(camp.camp_date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex justify-between mb-3">
                                        <span>🕐 Time</span>
                                        <span className="font-semibold">{camp.start_time} - {camp.end_time}</span>
                                    </div>
                                    <div className="flex justify-between mb-3">
                                        <span>📍 Location</span>
                                        <span className="font-semibold">{camp.location}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>👥 Registered</span>
                                        <span className="font-semibold">{camp.registered_donors} donors</span>
                                    </div>
                                </div>
                                <button
                                    className="btn"
                                    style={{ background: 'white', color: 'var(--primary-500)', width: '100%' }}
                                    onClick={() => handleRegisterForCamp(camp.id)}
                                >
                                    Register for Camp
                                </button>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Register as Donor Modal */}
            {showDonorModal && (
                <div className="modal-overlay" onClick={() => setShowDonorModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3 className="mb-4">🩸 Register as Blood Donor</h3>
                        <form onSubmit={handleRegisterDonor}>
                            <div className="form-group">
                                <label>Full Name *</label>
                                <input type="text" name="name" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Blood Type *</label>
                                <select name="bloodType" required className="form-input">
                                    <option value="">Select Blood Type</option>
                                    {bloodGroups.map(group => (
                                        <option key={group} value={group}>{group}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Phone Number *</label>
                                <input type="tel" name="phone" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input type="email" name="email" className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Location *</label>
                                <input type="text" name="location" required className="form-input" />
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button type="button" className="btn btn-outline flex-1" onClick={() => setShowDonorModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary flex-1" disabled={loading}>
                                    {loading ? 'Registering...' : 'Register'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Request Blood Modal */}
            {showRequestModal && (
                <div className="modal-overlay" onClick={() => setShowRequestModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3 className="mb-4">📢 Request Blood</h3>
                        <form onSubmit={handleRequestBlood}>
                            <div className="form-group">
                                <label>Contact Name *</label>
                                <input type="text" name="name" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Blood Type Needed *</label>
                                <select name="bloodType" required className="form-input">
                                    <option value="">Select Blood Type</option>
                                    {bloodGroups.map(group => (
                                        <option key={group} value={group}>{group}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Units Required *</label>
                                <input type="number" name="units" min="1" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Urgency Level *</label>
                                <select name="urgency" required className="form-input">
                                    <option value="Normal">Normal</option>
                                    <option value="Urgent">Urgent</option>
                                    <option value="Critical">Critical</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Hospital Name *</label>
                                <input type="text" name="hospital" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Location *</label>
                                <input type="text" name="location" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Contact Phone *</label>
                                <input type="tel" name="phone" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Contact Email</label>
                                <input type="email" name="email" className="form-input" />
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button type="button" className="btn btn-outline flex-1" onClick={() => setShowRequestModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary flex-1" disabled={loading}>
                                    {loading ? 'Submitting...' : 'Submit Request'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Contact Donor Modal */}
            {showContactModal && selectedDonor && (
                <div className="modal-overlay" onClick={() => setShowContactModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3 className="mb-4">📞 Contact Donor</h3>
                        <div className="mb-4">
                            <p className="mb-2"><strong>Name:</strong> {selectedDonor.name}</p>
                            <p className="mb-2"><strong>Blood Type:</strong> {selectedDonor.blood_type}</p>
                            <p className="mb-2"><strong>Phone:</strong> {selectedDonor.phone || 'Not provided'}</p>
                            <p className="mb-2"><strong>Email:</strong> {selectedDonor.email || 'Not provided'}</p>
                            <p className="mb-2"><strong>Location:</strong> {selectedDonor.location || 'Not provided'}</p>
                        </div>
                        <button className="btn btn-primary w-full" onClick={() => setShowContactModal(false)}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

BloodModule.propTypes = {
    user: PropTypes.shape({
        uid: PropTypes.string,
        name: PropTypes.string,
        email: PropTypes.string,
    }),
    onNavigate: PropTypes.func,
};

export default BloodModule;
