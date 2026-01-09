import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { db } from '../../firebase';
import { collection, addDoc, updateDoc, doc, onSnapshot, query, orderBy, serverTimestamp, arrayUnion, arrayRemove } from 'firebase/firestore';

const SafetyModule = ({ user, onNavigate }) => {
    const [showReportForm, setShowReportForm] = useState(false);
    const [activeCall, setActiveCall] = useState(null);
    const [callStatus, setCallStatus] = useState('initiating'); // initiating, connecting, connected
    const [callTimer, setCallTimer] = useState(0);

    // New State for requested features
    const [activeEmergencies, setActiveEmergencies] = useState([]);
    const [joinedEmergencies, setJoinedEmergencies] = useState([]); // This could be persisted in user profile too
    const [selectedDisaster, setSelectedDisaster] = useState(null);
    const [selectedMapMarker, setSelectedMapMarker] = useState(null);
    const [mapFilter, setMapFilter] = useState('All');

    // Form State
    const [reportData, setReportData] = useState({
        type: 'Medical',
        location: '',
        severity: 'High',
        description: ''
    });

    useEffect(() => {
        // Subscribe to active emergencies
        const q = query(collection(db, "emergencies"), orderBy("timestamp", "desc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const emergencies = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                // Helper to format mock relative time or handle JS dates
                time: doc.data().timestamp ? new Date(doc.data().timestamp.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'
            }));
            setActiveEmergencies(emergencies);
        });

        return () => unsubscribe();
    }, []);

    const nearbyHelpers = [
        { name: 'Rajesh Kumar', distance: '200m', responseTime: '2 mins', available: true },
        { name: 'Priya Sharma', distance: '350m', responseTime: '3 mins', available: true },
        { name: 'Amit Patel', distance: '500m', responseTime: '5 mins', available: false }
    ];

    const disasters = [
        {
            id: 1,
            type: 'Flood Warning',
            area: 'Low-lying areas',
            severity: 'Medium',
            issued: '2 hours ago',
            affected: '~500 families',
            details: 'Water levels rising in sector 4 and 5 due to continuous heavy rainfall. Residents are advised to move to higher ground. Relief camps set up at Community Center Hall.',
            instructions: ['Pack emergency bag', 'Turn off electricity', 'Move to first floor or higher']
        },
        {
            id: 2,
            type: 'Heavy Rain Alert',
            area: 'City-wide',
            severity: 'Low',
            issued: '30 mins ago',
            affected: 'All residents',
            details: 'Forecast predicts heavy rainfall for next 24 hours. Traffic disruptions expected on main highways.',
            instructions: ['Avoid unnecessary travel', 'Keep emergency contacts ready', 'Secure loose outdoor items']
        }
    ];

    useEffect(() => {
        let interval;
        if (activeCall) {
            if (callStatus === 'initiating') {
                setTimeout(() => setCallStatus('connecting'), 1500);
            } else if (callStatus === 'connecting') {
                setTimeout(() => setCallStatus('connected'), 2000);
            } else if (callStatus === 'connected') {
                interval = setInterval(() => {
                    setCallTimer(prev => prev + 1);
                }, 1000);
            }
        } else {
            setCallStatus('initiating');
            setCallTimer(0);
        }
        return () => clearInterval(interval);
    }, [activeCall, callStatus]);

    const handleEmergencyCall = (type) => {
        setActiveCall(type);
    };

    const endCall = () => {
        setActiveCall(null);
        setCallStatus('initiating');
        setCallTimer(0);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Join Response Functionality
    const handleJoinResponse = async (id) => {
        const isJoined = joinedEmergencies.includes(id);

        try {
            const emergencyRef = doc(db, "emergencies", id);
            // Optimistic update
            if (isJoined) {
                setJoinedEmergencies(prev => prev.filter(eId => eId !== id));
                await updateDoc(emergencyRef, {
                    respondersCount: (activeEmergencies.find(e => e.id === id)?.respondersCount || 1) - 1,
                    responderIds: arrayRemove(user?.uid)
                });
            } else {
                setJoinedEmergencies(prev => [...prev, id]);
                await updateDoc(emergencyRef, {
                    respondersCount: (activeEmergencies.find(e => e.id === id)?.respondersCount || 0) + 1,
                    responderIds: arrayUnion(user?.uid)
                });
            }
        } catch (error) {
            alert(`Failed to join response: ${error.message || 'Please try again'}`);
            // Revert optimistic update
            if (isJoined) setJoinedEmergencies(prev => [...prev, id]);
            else setJoinedEmergencies(prev => prev.filter(eId => eId !== id));
        }
    };

    const handleReportSubmit = async (e) => {
        e.preventDefault();
        try {
            await addDoc(collection(db, "emergencies"), {
                type: reportData.type,
                location: reportData.location || 'Unknown Location',
                timestamp: serverTimestamp(),
                severity: reportData.severity,
                respondersCount: 0,
                status: 'Active',
                description: reportData.description,
                coordinates: { top: `${Math.random() * 60 + 20}%`, left: `${Math.random() * 60 + 20}%` },
                reporterId: user?.uid || 'anonymous'
            });

            setShowReportForm(false);
            setReportData({ type: 'Medical', location: '', severity: 'High', description: '' });
            alert('Emergency Reported Successfully! Responders have been notified.');
        } catch (error) {
            alert(`Error submitting report: ${error.message || 'Please try again'}`);
        }
    };

    const getMapIcon = (type) => {
        switch (type) {
            case 'Fire': return '🔥';
            case 'Medical': return '🚑';
            case 'Accident': return '🚗';
            default: return '🚨';
        }
    };

    return (
        <div className="animate-fade-in relative">
            {/* Disaster Details Modal */}
            {selectedDisaster && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.7)', zIndex: 10000,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    backdropFilter: 'blur(5px)'
                }}>
                    <div className="card" style={{ maxWidth: '600px', width: '90%' }}>
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    ⚠️ {selectedDisaster.type}
                                </h2>
                                <p className="text-secondary">{selectedDisaster.issued}</p>
                            </div>
                            <button onClick={() => setSelectedDisaster(null)} className="btn btn-ghost">✕</button>
                        </div>

                        <div className="mb-4">
                            <h4 className="font-semibold mb-2">Situation Overview:</h4>
                            <p className="text-secondary mb-4">{selectedDisaster.details}</p>

                            <h4 className="font-semibold mb-2">Immedate Action Required:</h4>
                            <ul className="list-disc pl-5 space-y-1 text-secondary">
                                {selectedDisaster.instructions.map((inst, i) => (
                                    <li key={i}>{inst}</li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex justify-between items-center p-3 bg-opacity-10 bg-red-500 rounded-lg">
                            <div>
                                <span className="font-semibold">Affected Area:</span> {selectedDisaster.area}
                            </div>
                            <span className="badge badge-danger">Severity: {selectedDisaster.severity}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Report Emergency Modal - Existing */}
            {showReportForm && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.7)', zIndex: 9999,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    backdropFilter: 'blur(5px)'
                }}>
                    <div className="card" style={{ maxWidth: '500px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">🚨 Report Emergency</h2>
                            <button onClick={() => setShowReportForm(false)} className="btn btn-ghost btn-sm">✕</button>
                        </div>

                        <form onSubmit={handleReportSubmit} className="space-y-4">
                            <div className="form-group">
                                <label className="label">Emergency Type</label>
                                <select
                                    className="input"
                                    value={reportData.type}
                                    onChange={(e) => setReportData({ ...reportData, type: e.target.value })}
                                >
                                    <option>Medical</option>
                                    <option>Fire</option>
                                    <option>Accident</option>
                                    <option>Violence</option>
                                    <option>Other</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="label">Location</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="e.g. Main Market, Sector 15"
                                    required
                                    value={reportData.location}
                                    onChange={(e) => setReportData({ ...reportData, location: e.target.value })}
                                />
                                <button type="button" className="text-sm text-primary mt-1 flex items-center gap-1">
                                    📍 Use Current Location
                                </button>
                            </div>

                            <div className="form-group">
                                <label className="label">Severity</label>
                                <select
                                    className="input"
                                    value={reportData.severity}
                                    onChange={(e) => setReportData({ ...reportData, severity: e.target.value })}
                                >
                                    <option>Critical</option>
                                    <option>High</option>
                                    <option>Medium</option>
                                    <option>Low</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="label">Description (Optional)</label>
                                <textarea
                                    className="input"
                                    rows="3"
                                    placeholder="Describe the situation..."
                                    value={reportData.description}
                                    onChange={(e) => setReportData({ ...reportData, description: e.target.value })}
                                ></textarea>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button type="button" className="btn btn-outline flex-1" onClick={() => setShowReportForm(false)}>Cancel</button>
                                <button type="submit" className="btn btn-danger flex-1">Report Now</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Calling Overlay Modal - Existing */}
            {activeCall && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.85)', zIndex: 9999,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    backdropFilter: 'blur(8px)'
                }}>
                    <div className="text-center text-white" style={{ maxWidth: '400px', width: '90%' }}>
                        <div className="mb-8 relative">
                            <div className="animate-pulse" style={{
                                width: '120px', height: '120px',
                                background: callStatus === 'connected' ? 'var(--success)' : 'var(--danger)',
                                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto', boxShadow: `0 0 50px ${callStatus === 'connected' ? 'var(--success)' : 'var(--danger)'}`
                            }}>
                                <span style={{ fontSize: '3rem' }}>
                                    {activeCall === 'Medical' ? '🚑' :
                                        activeCall === 'Fire' ? '🔥' :
                                            activeCall === 'Accident' ? '🚗' : '👮'}
                                </span>
                            </div>
                            <div className="absolute top-0 left-0 right-0 bottom-0" style={{
                                border: `2px solid ${callStatus === 'connected' ? 'var(--success)' : 'var(--danger)'}`,
                                borderRadius: '50%', width: '120px', height: '120px', margin: '0 auto',
                                animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite'
                            }}></div>
                        </div>

                        <h2 className="text-3xl font-bold mb-2">
                            {callStatus === 'initiating' ? 'Initiating Alert...' :
                                callStatus === 'connecting' ? 'Connecting to Network...' : 'Alert Active'}
                        </h2>

                        <p className="text-xl mb-8" style={{ opacity: 0.9 }}>{activeCall} Emergency</p>

                        {callStatus === 'connected' && (
                            <div className="text-4xl font-mono mb-8 font-bold">{formatTime(callTimer)}</div>
                        )}

                        <div className="flex flex-col gap-4">
                            {callStatus === 'connected' ? (
                                <div className="p-4 rounded-lg bg-gray-800 bg-opacity-50 mb-4 text-sm">
                                    ✅ Location Shared<br />
                                    ✅ Nearby Responders Alerted<br />
                                    ✅ Control Room Notified
                                </div>
                            ) : null}

                            <button onClick={endCall} className="btn btn-lg" style={{ background: 'var(--danger)', border: 'none', borderRadius: '50px', padding: '1rem 3rem', fontSize: '1.2rem', fontWeight: 'bold', marginTop: '1rem' }}>
                                ❌ {callStatus === 'connected' ? 'End Alert' : 'Cancel'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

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
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🚨 Safety & Emergency</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>
                        Real-time emergency response & community safety network
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowReportForm(!showReportForm)}>
                    🚨 Report Emergency
                </button>
            </div>

            {/* Emergency Stats */}
            <div className="grid grid-cols-4 gap-6 mb-8">
                <div className="stat-card" style={{ borderLeft: '4px solid var(--danger)' }}>
                    <div className="stat-label">Active Emergencies</div>
                    <div className="stat-value" style={{ color: 'var(--danger)' }}>{activeEmergencies.filter(e => e.status === 'Active').length}</div>
                    <div className="stat-change negative">↑ Live Data</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '4px solid var(--success)' }}>
                    <div className="stat-label">Available Responders</div>
                    <div className="stat-value">234</div>
                    <div className="stat-change positive">98% active</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '4px solid var(--warning)' }}>
                    <div className="stat-label">Avg Response Time</div>
                    <div className="stat-value">4.2 min</div>
                    <div className="stat-change positive">↓ 15% faster</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '4px solid var(--info)' }}>
                    <div className="stat-label">Resolved Today</div>
                    <div className="stat-value">67</div>
                    <div className="stat-change positive">↑ +12</div>
                </div>
            </div>

            {/* Quick Alert Buttons */}
            <div className="card mb-6" style={{ background: 'var(--danger-gradient)', color: 'white' }}>
                <h3 style={{ color: 'white', marginBottom: '1rem' }}>⚡ Quick Emergency Alert</h3>
                <div className="grid grid-cols-4 gap-4">
                    {['Medical', 'Fire', 'Accident', 'Police'].map(type => (
                        <button
                            key={type}
                            onClick={() => handleEmergencyCall(type)}
                            className="btn btn-lg transition-transform hover:scale-105 active:scale-95"
                            style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '2px solid white' }}
                        >
                            {type === 'Medical' ? '🚑' : type === 'Fire' ? '🔥' : type === 'Accident' ? '🚗' : '👮'} {type}
                        </button>
                    ))}
                </div>
                <p className="text-sm mt-3" style={{ opacity: 0.9 }}>
                    ⚠️ Press any button to instantly alert nearby responders and control room (Simulated)
                </p>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6">
                {/* Active Emergencies List */}
                <div className="card">
                    <h3 className="mb-4">🚨 Active Emergencies</h3>
                    {activeEmergencies.length === 0 ? (
                        <div className="text-center p-8 text-secondary">
                            ✅ No active emergencies reported in your area. Stay safe!
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {activeEmergencies.map(emergency => (
                                <div key={emergency.id} className="p-4" style={{
                                    background: 'var(--bg-secondary)',
                                    borderRadius: 'var(--radius-md)',
                                    borderLeft: `4px solid ${emergency.status === 'Resolved' ? 'var(--success)' : 'var(--danger)'}`,
                                    opacity: emergency.status === 'Resolved' ? 0.7 : 1
                                }}>
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <div className="font-semibold text-lg">{emergency.type}</div>
                                            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                📍 {emergency.location}
                                            </div>
                                        </div>
                                        <span className={`badge ${emergency.status === 'Resolved' ? 'badge-success' : 'badge-danger'}`}>
                                            {emergency.status === 'Resolved' ? 'Resolved' : emergency.severity}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center mt-3">
                                        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                            🕐 {emergency.time} • 👥 {emergency.respondersCount || 0} responding
                                        </div>
                                        {emergency.status === 'Active' && (
                                            <button
                                                className={`btn btn-sm ${joinedEmergencies.includes(emergency.id) ? 'btn-success' : 'btn-primary'}`}
                                                onClick={() => handleJoinResponse(emergency.id)}
                                            >
                                                {joinedEmergencies.includes(emergency.id) ? '✓ Joined' : 'Join Response'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Nearby Helpers */}
                <div className="card">
                    <h3 className="mb-4">👥 Nearby Available Helpers</h3>
                    <div className="space-y-3">
                        {nearbyHelpers.map((helper, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3" style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
                                <div className="flex items-center gap-3">
                                    <div style={{
                                        width: '40px', height: '40px', borderRadius: '50%',
                                        background: 'var(--primary-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: 'white', fontWeight: 'bold'
                                    }}>
                                        {helper.name.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="font-semibold">{helper.name}</div>
                                        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                            📍 {helper.distance} • ⏱️ {helper.responseTime}
                                        </div>
                                    </div>
                                </div>
                                {helper.available ? (
                                    <span className="badge badge-success">Available</span>
                                ) : (
                                    <span className="badge" style={{ background: 'var(--gray-200)', color: 'var(--gray-600)' }}>Busy</span>
                                )}
                            </div>
                        ))}
                    </div>
                    <button className="btn btn-outline mt-4" style={{ width: '100%' }}>
                        View All Volunteers
                    </button>
                </div>
            </div>

            {/* Disaster Alerts */}
            <div className="card mb-6">
                <h3 className="mb-4">🌪️ Natural Disaster Alerts</h3>
                <div className="grid gap-4">
                    {disasters.map(disaster => (
                        <div key={disaster.id} className="flex items-center justify-between p-4" style={{ background: 'var(--warning-gradient)', borderRadius: 'var(--radius-md)', color: 'white' }}>
                            <div className="flex items-center gap-4">
                                <div style={{ fontSize: '2rem' }}>⚠️</div>
                                <div>
                                    <div className="font-semibold text-lg">{disaster.type}</div>
                                    <div className="text-sm mt-1" style={{ opacity: 0.9 }}>
                                        📍 {disaster.area} • 👥 {disaster.affected}
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-sm" style={{ opacity: 0.9 }}>Issued {disaster.issued}</div>
                                <button className="btn btn-sm mt-2" style={{ background: 'white', color: 'var(--warning)' }} onClick={() => setSelectedDisaster(disaster)}>
                                    View Details
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Interactive Emergency Map */}
            <div className="card">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="mb-0">🗺️ Live Emergency Map</h3>
                    <div className="flex gap-2">
                        {['All', 'Active', 'Medical', 'Fire'].map(filter => (
                            <button
                                key={filter}
                                className={`btn btn-sm ${mapFilter === filter ? 'btn-primary' : 'btn-ghost'}`}
                                onClick={() => setMapFilter(filter)}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>

                <div style={{
                    height: '400px',
                    background: '#e5e7eb', // Simple map-like background color
                    borderRadius: 'var(--radius-md)',
                    position: 'relative',
                    overflow: 'hidden',
                    backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' // Subtle pattern
                }}>
                    {/* Simulated Map Grid/Streets */}
                    <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '20px', background: 'rgba(255,255,255,0.4)' }}></div>
                    <div style={{ position: 'absolute', top: 0, bottom: 0, left: '30%', width: '20px', background: 'rgba(255,255,255,0.4)' }}></div>
                    <div style={{ position: 'absolute', top: 0, bottom: 0, left: '70%', width: '20px', background: 'rgba(255,255,255,0.4)' }}></div>

                    {/* Interactive Markers */}
                    {activeEmergencies
                        .filter(e => mapFilter === 'All' || (mapFilter === 'Active' && e.status === 'Active') || e.type.includes(mapFilter))
                        .map(emergency => (
                            <div
                                key={emergency.id}
                                onClick={() => setSelectedMapMarker(emergency)}
                                style={{
                                    position: 'absolute',
                                    top: emergency.coordinates.top,
                                    left: emergency.coordinates.left,
                                    cursor: 'pointer',
                                    transform: 'translate(-50%, -50%)',
                                    zIndex: 10
                                }}
                                className="transition-transform hover:scale-125"
                            >
                                <div className={`animate-bounce`} style={{ fontSize: '2rem' }}>
                                    {getMapIcon(emergency.type)}
                                </div>
                                {/* Pulse effect for active emergencies */}
                                {emergency.status === 'Active' && (
                                    <div className="absolute top-0 left-0 right-0 bottom-0 animate-ping rounded-full bg-red-500 opacity-20"></div>
                                )}
                            </div>
                        ))}

                    {/* Helper Markers */}
                    <div style={{ position: 'absolute', bottom: '30%', left: '50%', fontSize: '1.5rem' }} title="Nearby Helper">👨‍🚒</div>
                    <div style={{ position: 'absolute', top: '20%', right: '20%', fontSize: '1.5rem' }} title="Police Patrol">🚓</div>

                    {/* Map Marker Popup */}
                    {selectedMapMarker && (
                        <div style={{
                            position: 'absolute',
                            top: selectedMapMarker.coordinates.top,
                            left: selectedMapMarker.coordinates.left,
                            transform: 'translate(-50%, -130%)',
                            background: 'white',
                            padding: '10px',
                            borderRadius: '8px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                            zIndex: 20,
                            minWidth: '200px',
                            color: 'black'
                        }}>
                            <div className="flex justify-between items-start">
                                <h4 className="font-bold text-sm">{selectedMapMarker.type}</h4>
                                <button onClick={(e) => { e.stopPropagation(); setSelectedMapMarker(null) }} className="text-gray-500 hover:text-black">×</button>
                            </div>
                            <p className="text-xs text-gray-600 mb-2">{selectedMapMarker.location}</p>
                            <div className="flex justify-between items-center">
                                <span className={`badge badge-sm ${selectedMapMarker.status === 'Active' ? 'badge-danger' : 'badge-success'}`}>
                                    {selectedMapMarker.status}
                                </span>
                                <button className="btn btn-xs btn-primary" onClick={(e) => {
                                    e.stopPropagation();
                                    handleJoinResponse(selectedMapMarker.id);
                                }}>
                                    {joinedEmergencies.includes(selectedMapMarker.id) ? 'Joined' : 'Join'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                <div className="text-center mt-2 text-sm text-secondary">
                    Click markers to view details or interact
                </div>
            </div>
        </div>
    );
};

SafetyModule.propTypes = {
    user: PropTypes.shape({
        uid: PropTypes.string,
        name: PropTypes.string,
        email: PropTypes.string,
    }),
};

export default SafetyModule;
