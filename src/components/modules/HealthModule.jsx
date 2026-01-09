import { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

const HealthModule = ({ user, onNavigate }) => {
    const [activeTab, setActiveTab] = useState('families');
    const [families, setFamilies] = useState([]);
    const [pregnancies, setPregnancies] = useState([]);
    const [vaccinations, setVaccinations] = useState([]);
    const [showAddFamilyModal, setShowAddFamilyModal] = useState(false);
    const [showAddPregnancyModal, setShowAddPregnancyModal] = useState(false);
    const [showAddVaccinationModal, setShowAddVaccinationModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedFamily, setSelectedFamily] = useState(null);
    const [loading, setLoading] = useState(false);

    // Voice Assistant State
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [response, setResponse] = useState('');
    const [isSpeaking, setIsSpeaking] = useState(false);
    const recognitionRef = useRef(null);

    const API_URL = 'http://localhost:3001/api';

    // Fetch data on component mount
    useEffect(() => {
        fetchFamilies();
        fetchPregnancies();
        fetchVaccinations();
    }, []);

    const fetchFamilies = async () => {
        try {
            const response = await fetch(`${API_URL}/family-health-profiles`);
            const data = await response.json();
            if (data.success) {
                setFamilies(data.families);
            }
        } catch (error) {
            console.error('Error fetching families:', error);
        }
    };

    const fetchPregnancies = async () => {
        try {
            const response = await fetch(`${API_URL}/pregnancy-tracking`);
            const data = await response.json();
            if (data.success) {
                setPregnancies(data.pregnancies);
            }
        } catch (error) {
            console.error('Error fetching pregnancies:', error);
        }
    };

    const fetchVaccinations = async () => {
        try {
            const response = await fetch(`${API_URL}/vaccination-schedule`);
            const data = await response.json();
            if (data.success) {
                setVaccinations(data.vaccinations);
            }
        } catch (error) {
            console.error('Error fetching vaccinations:', error);
        }
    };

    const handleAddFamily = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.target);

        try {
            const response = await fetch(`${API_URL}/family-health-profiles`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    familyId: `FAM-${Date.now()}`,
                    familyName: formData.get('familyName'),
                    totalMembers: parseInt(formData.get('totalMembers')),
                    ashaWorker: formData.get('ashaWorker'),
                    location: formData.get('location'),
                    contactPhone: formData.get('contactPhone'),
                })
            });

            const data = await response.json();
            if (data.success) {
                alert('Family profile added successfully!');
                setShowAddFamilyModal(false);
                fetchFamilies();
            }
        } catch (error) {
            console.error('Error adding family:', error);
            alert('Failed to add family profile');
        } finally {
            setLoading(false);
        }
    };

    const handleAddPregnancy = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.target);

        try {
            const response = await fetch(`${API_URL}/pregnancy-tracking`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    familyId: formData.get('familyId'),
                    motherName: formData.get('motherName'),
                    age: parseInt(formData.get('age')),
                    pregnancyWeek: parseInt(formData.get('pregnancyWeek')),
                    nextCheckup: formData.get('nextCheckup'),
                    riskLevel: formData.get('riskLevel'),
                    ashaWorker: formData.get('ashaWorker'),
                    ashaPhone: formData.get('ashaPhone'),
                    notes: formData.get('notes'),
                })
            });

            const data = await response.json();
            if (data.success) {
                alert('Pregnancy tracking added successfully!');
                setShowAddPregnancyModal(false);
                fetchPregnancies();
            }
        } catch (error) {
            console.error('Error adding pregnancy:', error);
            alert('Failed to add pregnancy tracking');
        } finally {
            setLoading(false);
        }
    };

    const handleAddVaccination = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.target);

        try {
            const response = await fetch(`${API_URL}/vaccination-schedule`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    familyId: formData.get('familyId'),
                    childName: formData.get('childName'),
                    ageMonths: parseInt(formData.get('ageMonths')),
                    vaccineName: formData.get('vaccineName'),
                    vaccineDose: formData.get('vaccineDose'),
                    scheduledDate: formData.get('scheduledDate'),
                    notes: formData.get('notes'),
                })
            });

            const data = await response.json();
            if (data.success) {
                alert('Vaccination scheduled successfully!');
                setShowAddVaccinationModal(false);
                fetchVaccinations();
            }
        } catch (error) {
            console.error('Error adding vaccination:', error);
            alert('Failed to schedule vaccination');
        } finally {
            setLoading(false);
        }
    };

    const handleMarkVaccinationComplete = async (vaccinationId) => {
        try {
            const response = await fetch(`${API_URL}/vaccination-schedule/${vaccinationId}/complete`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ administeredBy: user?.name || 'ASHA Worker' })
            });

            const data = await response.json();
            if (data.success) {
                alert('Vaccination marked as complete!');
                fetchVaccinations();
            }
        } catch (error) {
            console.error('Error marking vaccination complete:', error);
            alert('Failed to mark vaccination as complete');
        }
    };

    const handleViewFamilyDetails = (family) => {
        setSelectedFamily(family);
        setShowDetailsModal(true);
    };

    const getRiskColor = (risk) => {
        switch (risk?.toLowerCase()) {
            case 'high': return 'var(--danger)';
            case 'medium': return 'var(--warning)';
            case 'low': return 'var(--success)';
            default: return 'var(--text-secondary)';
        }
    };

    // Voice Assistant Logic
    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.lang = 'en-IN';

            recognitionRef.current.onstart = () => {
                setIsListening(true);
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };

            recognitionRef.current.onresult = (event) => {
                const currentTranscript = event.results[0][0].transcript;
                setTranscript(currentTranscript);
                processCommand(currentTranscript);
            };

            recognitionRef.current.onerror = (event) => {
                setResponse(`Sorry, speech recognition error: ${event.error || 'Please try again'}`);
                setIsListening(false);
            };
        } else {
            setResponse('Voice recognition is not supported in this browser.');
        }
    }, []);

    const startListening = () => {
        if (recognitionRef.current && !isListening) {
            setTranscript('');
            setResponse('Listening...');
            recognitionRef.current.start();
        }
    };

    const stopListening = () => {
        if (recognitionRef.current && isListening) {
            recognitionRef.current.stop();
        }
    };

    const speakResponse = (text) => {
        if ('speechSynthesis' in window) {
            setIsSpeaking(true);
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.onend = () => setIsSpeaking(false);
            window.speechSynthesis.speak(utterance);
        }
    };

    const processCommand = (command) => {
        const lowerCommand = command.toLowerCase();
        let reply = "I didn't capture that. Please try again.";

        if (lowerCommand.includes('family') || lowerCommand.includes('families')) {
            setActiveTab('families');
            reply = `Showing ${families.length} families. ${families.filter(f => f.risk_level === 'High').length} families have high risk level.`;
        } else if (lowerCommand.includes('pregnancy') || lowerCommand.includes('pregnancies')) {
            setActiveTab('pregnancy');
            reply = `Here are ${pregnancies.length} active pregnancies. ${pregnancies.filter(p => p.risk_level === 'High').length} are high risk cases.`;
        } else if (lowerCommand.includes('vaccine') || lowerCommand.includes('vaccination')) {
            setActiveTab('vaccination');
            reply = `Showing ${vaccinations.length} vaccination schedules. ${vaccinations.filter(v => v.status === 'Overdue').length} are overdue.`;
        } else if (lowerCommand.includes('risk') || lowerCommand.includes('prediction') || lowerCommand.includes('insight')) {
            setActiveTab('ai-insights');
            reply = 'Here is the AI Risk Prediction report with voice assistant features.';
        } else if (lowerCommand.includes('hello') || lowerCommand.includes('hi')) {
            reply = 'Namaste! I am your ASHA assistant. How can I help you today?';
        }

        setResponse(reply);
        speakResponse(reply);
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

            {/* Header */}
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                        🩺 Health & ASHA
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>
                        Comprehensive health tracking with AI-powered risk prediction
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    if (activeTab === 'families') setShowAddFamilyModal(true);
                    else if (activeTab === 'pregnancy') setShowAddPregnancyModal(true);
                    else if (activeTab === 'vaccination') setShowAddVaccinationModal(true);
                }}>
                    + Add New {activeTab === 'families' ? 'Family' : activeTab === 'pregnancy' ? 'Pregnancy' : 'Vaccination'}
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-6 mb-8">
                <div className="stat-card">
                    <div className="stat-label">Total Families</div>
                    <div className="stat-value">{families.length}</div>
                    <div className="stat-change positive">Registered</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Active Pregnancies</div>
                    <div className="stat-value">{pregnancies.length}</div>
                    <div className="stat-change positive">Being tracked</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Vaccinations Due</div>
                    <div className="stat-value">{vaccinations.filter(v => v.status === 'Scheduled').length}</div>
                    <div className="stat-change negative">{vaccinations.filter(v => v.status === 'Overdue').length} overdue</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">High Risk Cases</div>
                    <div className="stat-value">{pregnancies.filter(p => p.risk_level === 'High').length}</div>
                    <div className="stat-change positive">Need attention</div>
                </div>
            </div>

            {/* Tabs */}
            <div className="mb-6">
                <div className="flex gap-2" style={{ borderBottom: '2px solid var(--border-color)' }}>
                    {['families', 'pregnancy', 'vaccination', 'ai-insights'].map(tab => (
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
                            {tab.charAt(0).toUpperCase() + tab.slice(1).replace('-', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content based on active tab */}
            {activeTab === 'families' && (
                <div className="grid gap-4">
                    {families.length === 0 ? (
                        <div className="card text-center py-8">
                            <p style={{ color: 'var(--text-secondary)' }}>No family profiles yet. Add the first family!</p>
                        </div>
                    ) : (
                        families.map(family => (
                            <div key={family.id} className="card">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-6">
                                        <div style={{ fontSize: '2.5rem' }}>👨‍👩‍👧‍👦</div>
                                        <div>
                                            <div className="font-semibold text-lg">{family.family_name}</div>
                                            <div className="flex gap-4 mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                <span>👥 {family.total_members} members</span>
                                                <span>🤰 {family.active_pregnancies} pregnancy</span>
                                                <span>💉 {family.pending_vaccinations} pending vaccinations</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-center">
                                            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Risk Level</div>
                                            <div className="font-bold" style={{ color: getRiskColor(family.risk_level), fontSize: '1.125rem' }}>
                                                {family.risk_level || 'Low'}
                                            </div>
                                        </div>
                                        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                            ASHA: {family.asha_worker || 'Not assigned'}
                                        </div>
                                        <button
                                            className="btn btn-sm btn-primary"
                                            onClick={() => handleViewFamilyDetails(family)}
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

            {activeTab === 'pregnancy' && (
                <div className="grid gap-4">
                    {pregnancies.length === 0 ? (
                        <div className="card text-center py-8">
                            <p style={{ color: 'var(--text-secondary)' }}>No pregnancy tracking records</p>
                        </div>
                    ) : (
                        pregnancies.map(pregnancy => (
                            <div key={pregnancy.id} className="card">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-6">
                                        <div style={{ fontSize: '2.5rem' }}>🤰</div>
                                        <div>
                                            <div className="font-semibold text-lg">{pregnancy.mother_name}</div>
                                            <div className="flex gap-4 mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                <span>📅 Week {pregnancy.pregnancy_week}</span>
                                                <span>👩‍⚕️ ASHA: {pregnancy.asha_worker}</span>
                                                <span>🏥 Next: {new Date(pregnancy.next_checkup).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span
                                            className="badge"
                                            style={{
                                                background: pregnancy.risk_level === 'High' ? '#fee2e2' : pregnancy.risk_level === 'Medium' ? '#fef3c7' : '#d1fae5',
                                                color: pregnancy.risk_level === 'High' ? '#991b1b' : pregnancy.risk_level === 'Medium' ? '#92400e' : '#065f46'
                                            }}
                                        >
                                            {pregnancy.risk_level} Risk
                                        </span>
                                        <button className="btn btn-sm btn-primary">Track Progress</button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {activeTab === 'vaccination' && (
                <div className="grid gap-4">
                    {vaccinations.length === 0 ? (
                        <div className="card text-center py-8">
                            <p style={{ color: 'var(--text-secondary)' }}>No vaccination schedules</p>
                        </div>
                    ) : (
                        vaccinations.map(vac => (
                            <div key={vac.id} className="card">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-6">
                                        <div style={{ fontSize: '2.5rem' }}>💉</div>
                                        <div>
                                            <div className="font-semibold text-lg">{vac.child_name}</div>
                                            <div className="flex gap-4 mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                <span>👶 Age: {vac.age_months} months</span>
                                                <span>💊 {vac.vaccine_name} {vac.vaccine_dose ? `(${vac.vaccine_dose})` : ''}</span>
                                                <span>📅 {new Date(vac.scheduled_date).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span
                                            className={`badge ${vac.status === 'Overdue' ? 'badge-danger' : vac.status === 'Completed' ? 'badge-success' : 'badge-info'}`}
                                        >
                                            {vac.status}
                                        </span>
                                        {vac.status !== 'Completed' && (
                                            <button
                                                className="btn btn-sm btn-primary"
                                                onClick={() => handleMarkVaccinationComplete(vac.id)}
                                            >
                                                Mark Complete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {activeTab === 'ai-insights' && (
                <div className="grid grid-cols-2 gap-6">
                    <div className="card" style={{ background: 'var(--primary-gradient)', color: 'white' }}>
                        <h3 style={{ color: 'white', marginBottom: '1rem' }}>🤖 AI Risk Prediction</h3>
                        <div className="mb-4">
                            <div className="flex justify-between mb-2">
                                <span>High-risk pregnancies identified</span>
                                <span className="font-bold">{pregnancies.filter(p => p.risk_level === 'High').length}</span>
                            </div>
                            <div className="flex justify-between mb-2">
                                <span>Overdue vaccinations</span>
                                <span className="font-bold">{vaccinations.filter(v => v.status === 'Overdue').length}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Families needing attention</span>
                                <span className="font-bold">{families.filter(f => f.risk_level === 'High').length}</span>
                            </div>
                        </div>
                        <button className="btn" style={{ background: 'white', color: 'var(--primary-500)' }}>
                            View Full Report
                        </button>
                    </div>

                    <div className="card">
                        <div className="flex justify-between items-center mb-4">
                            <h3>🎙️ Voice Assistant</h3>
                            {isListening ? (
                                <span className="badge badge-error animate-pulse">🔴 Listening...</span>
                            ) : (
                                <span className="badge" style={{ background: 'var(--bg-secondary)' }}>⚪ Idle</span>
                            )}
                        </div>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            Use voice commands to navigate and access health information instantly.
                        </p>

                        <div className="flex flex-col gap-4 mb-4">
                            <div
                                className="p-4 rounded-lg"
                                style={{ background: 'var(--bg-secondary)', minHeight: '80px' }}
                            >
                                <div className="text-xs text-uppercase mb-1" style={{ color: 'var(--text-secondary)', fontWeight: 'bold' }}>Transcript:</div>
                                <p>{transcript || 'Say "Show Families"...'}</p>
                            </div>

                            <div
                                className="p-4 rounded-lg"
                                style={{ background: 'rgba(79, 70, 229, 0.1)', border: '1px solid var(--primary-500)' }}
                            >
                                <div className="text-xs text-uppercase mb-1" style={{ color: 'var(--primary-500)', fontWeight: 'bold' }}>Assistant:</div>
                                <p>{response || 'Ready to help.'}</p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                className={`btn flex-1 ${isListening ? 'btn-danger' : 'btn-primary'}`}
                                onClick={isListening ? stopListening : startListening}
                            >
                                {isListening ? '🛑 Stop Listening' : '🎤 Start Voice'}
                            </button>
                            <button className="btn btn-outline flex-1">🌐 English (IN)</button>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                            <div className="text-sm font-semibold mb-2">Try saying:</div>
                            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                • &quot;Show families&quot;<br />
                                • &quot;Check pregnancy details&quot;<br />
                                • &quot;Vaccination status&quot;<br />
                                • &quot;Risk report&quot;
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Family Modal */}
            {showAddFamilyModal && (
                <div className="modal-overlay" onClick={() => setShowAddFamilyModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3 className="mb-4">👨‍👩‍👧‍👦 Add Family Profile</h3>
                        <form onSubmit={handleAddFamily}>
                            <div className="form-group">
                                <label>Family Name *</label>
                                <input type="text" name="familyName" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Total Members *</label>
                                <input type="number" name="totalMembers" min="1" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>ASHA Worker</label>
                                <input type="text" name="ashaWorker" className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Location *</label>
                                <input type="text" name="location" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Contact Phone *</label>
                                <input type="tel" name="contactPhone" required className="form-input" />
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button type="button" className="btn btn-outline flex-1" onClick={() => setShowAddFamilyModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary flex-1" disabled={loading}>
                                    {loading ? 'Adding...' : 'Add Family'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Pregnancy Modal */}
            {showAddPregnancyModal && (
                <div className="modal-overlay" onClick={() => setShowAddPregnancyModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3 className="mb-4">🤰 Add Pregnancy Tracking</h3>
                        <form onSubmit={handleAddPregnancy}>
                            <div className="form-group">
                                <label>Family ID *</label>
                                <input type="text" name="familyId" required className="form-input" placeholder="FAM-XXXXX" />
                            </div>
                            <div className="form-group">
                                <label>Mother Name *</label>
                                <input type="text" name="motherName" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Age *</label>
                                <input type="number" name="age" min="15" max="50" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Pregnancy Week *</label>
                                <input type="number" name="pregnancyWeek" min="1" max="42" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Next Checkup Date *</label>
                                <input type="date" name="nextCheckup" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Risk Level *</label>
                                <select name="riskLevel" required className="form-input">
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>ASHA Worker</label>
                                <input type="text" name="ashaWorker" className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>ASHA Phone</label>
                                <input type="tel" name="ashaPhone" className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Notes</label>
                                <textarea name="notes" className="form-input" rows="3"></textarea>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button type="button" className="btn btn-outline flex-1" onClick={() => setShowAddPregnancyModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary flex-1" disabled={loading}>
                                    {loading ? 'Adding...' : 'Add Pregnancy'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Vaccination Modal */}
            {showAddVaccinationModal && (
                <div className="modal-overlay" onClick={() => setShowAddVaccinationModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3 className="mb-4">💉 Schedule Vaccination</h3>
                        <form onSubmit={handleAddVaccination}>
                            <div className="form-group">
                                <label>Family ID *</label>
                                <input type="text" name="familyId" required className="form-input" placeholder="FAM-XXXXX" />
                            </div>
                            <div className="form-group">
                                <label>Child Name *</label>
                                <input type="text" name="childName" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Age (months) *</label>
                                <input type="number" name="ageMonths" min="0" max="60" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Vaccine Name *</label>
                                <input type="text" name="vaccineName" required className="form-input" placeholder="e.g., DPT, OPV, MMR" />
                            </div>
                            <div className="form-group">
                                <label>Dose</label>
                                <input type="text" name="vaccineDose" className="form-input" placeholder="e.g., 1st dose, 2nd dose" />
                            </div>
                            <div className="form-group">
                                <label>Scheduled Date *</label>
                                <input type="date" name="scheduledDate" required className="form-input" />
                            </div>
                            <div className="form-group">
                                <label>Notes</label>
                                <textarea name="notes" className="form-input" rows="2"></textarea>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button type="button" className="btn btn-outline flex-1" onClick={() => setShowAddVaccinationModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary flex-1" disabled={loading}>
                                    {loading ? 'Scheduling...' : 'Schedule'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Family Details Modal */}
            {showDetailsModal && selectedFamily && (
                <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3 className="mb-4">👨‍👩‍👧‍👦 Family Details</h3>
                        <div className="mb-4">
                            <p className="mb-2"><strong>Family Name:</strong> {selectedFamily.family_name}</p>
                            <p className="mb-2"><strong>Family ID:</strong> {selectedFamily.family_id}</p>
                            <p className="mb-2"><strong>Total Members:</strong> {selectedFamily.total_members}</p>
                            <p className="mb-2"><strong>Active Pregnancies:</strong> {selectedFamily.active_pregnancies}</p>
                            <p className="mb-2"><strong>Pending Vaccinations:</strong> {selectedFamily.pending_vaccinations}</p>
                            <p className="mb-2"><strong>Risk Level:</strong> <span style={{ color: getRiskColor(selectedFamily.risk_level) }}>{selectedFamily.risk_level || 'Low'}</span></p>
                            <p className="mb-2"><strong>ASHA Worker:</strong> {selectedFamily.asha_worker || 'Not assigned'}</p>
                            <p className="mb-2"><strong>Location:</strong> {selectedFamily.location || 'Not provided'}</p>
                            <p className="mb-2"><strong>Contact Phone:</strong> {selectedFamily.contact_phone || 'Not provided'}</p>
                        </div>
                        <button className="btn btn-primary w-full" onClick={() => setShowDetailsModal(false)}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

HealthModule.propTypes = {
    user: PropTypes.shape({
        uid: PropTypes.string,
        name: PropTypes.string,
        email: PropTypes.string,
    }),
    onNavigate: PropTypes.func,
};

export default HealthModule;
