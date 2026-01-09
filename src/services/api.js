// API Service for connecting to the Neon PostgreSQL backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiService {
    constructor() {
        this.baseUrl = API_BASE_URL;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'API request failed');
            }

            return data;
        } catch (error) {
            console.error(`API Error [${endpoint}]:`, error.message);
            throw error;
        }
    }

    // ============== Health Check ==============
    async healthCheck() {
        return this.request('/health');
    }

    async initializeDatabase() {
        return this.request('/db/init', { method: 'POST' });
    }

    // ============== Users ==============
    async createOrUpdateUser(userData) {
        return this.request('/users', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    }

    async getUser(uid) {
        return this.request(`/users/${uid}`);
    }

    // ============== Road Reports ==============
    async getRoadReports() {
        return this.request('/road-reports');
    }

    async createRoadReport(reportData) {
        return this.request('/road-reports', {
            method: 'POST',
            body: JSON.stringify(reportData),
        });
    }

    async upvoteRoadReport(reportId) {
        return this.request(`/road-reports/${reportId}/upvote`, {
            method: 'PUT',
        });
    }

    async updateRoadReportStatus(reportId, status) {
        return this.request(`/road-reports/${reportId}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status }),
        });
    }

    // ============== Health Profiles ==============
    async getHealthProfiles() {
        return this.request('/health-profiles');
    }

    async createHealthProfile(profileData) {
        return this.request('/health-profiles', {
            method: 'POST',
            body: JSON.stringify(profileData),
        });
    }

    // ============== Food Donations ==============
    async getFoodDonations() {
        return this.request('/food-donations');
    }

    async createFoodDonation(donationData) {
        return this.request('/food-donations', {
            method: 'POST',
            body: JSON.stringify(donationData),
        });
    }

    async claimFoodDonation(donationId, claimedBy) {
        return this.request(`/food-donations/${donationId}/claim`, {
            method: 'PUT',
            body: JSON.stringify({ claimedBy }),
        });
    }

    // ============== Emergency Alerts ==============
    async getEmergencyAlerts() {
        return this.request('/emergency-alerts');
    }

    async createEmergencyAlert(alertData) {
        return this.request('/emergency-alerts', {
            method: 'POST',
            body: JSON.stringify(alertData),
        });
    }

    async resolveEmergencyAlert(alertId) {
        return this.request(`/emergency-alerts/${alertId}/resolve`, {
            method: 'PUT',
        });
    }

    // ============== Civic Issues ==============
    async getCivicIssues() {
        return this.request('/civic-issues');
    }

    async createCivicIssue(issueData) {
        return this.request('/civic-issues', {
            method: 'POST',
            body: JSON.stringify(issueData),
        });
    }

    // ============== Scheme Applications ==============
    async getSchemeApplications() {
        return this.request('/scheme-applications');
    }

    async createSchemeApplication(applicationData) {
        return this.request('/scheme-applications', {
            method: 'POST',
            body: JSON.stringify(applicationData),
        });
    }

    // ============== Activity Log ==============
    async logActivity(activityData) {
        return this.request('/activity-log', {
            method: 'POST',
            body: JSON.stringify(activityData),
        });
    }

    async getActivityLog(userId = null, limit = 50) {
        let endpoint = `/activity-log?limit=${limit}`;
        if (userId) {
            endpoint += `&userId=${userId}`;
        }
        return this.request(endpoint);
    }

    // ============== Stats ==============
    async getStats() {
        return this.request('/stats');
    }

    // ============== Lost and Found ==============
    async getLostFoundItems(type = null, status = null) {
        let endpoint = '/lost-found';
        const params = [];
        if (type) params.push(`type=${type}`);
        if (status) params.push(`status=${status}`);
        if (params.length > 0) {
            endpoint += '?' + params.join('&');
        }
        return this.request(endpoint);
    }

    async getLostFoundItem(id) {
        return this.request(`/lost-found/${id}`);
    }

    async createLostFoundItem(itemData) {
        return this.request('/lost-found', {
            method: 'POST',
            body: JSON.stringify(itemData),
        });
    }

    async updateLostFoundItem(id, itemData) {
        return this.request(`/lost-found/${id}`, {
            method: 'PUT',
            body: JSON.stringify(itemData),
        });
    }

    async matchLostFoundItem(id, matchedItemId, matchConfidence) {
        return this.request(`/lost-found/${id}/match`, {
            method: 'PUT',
            body: JSON.stringify({ matchedItemId, matchConfidence }),
        });
    }

    async resolveLostFoundItem(id) {
        return this.request(`/lost-found/${id}/resolve`, {
            method: 'PUT',
        });
    }

    async deleteLostFoundItem(id) {
        return this.request(`/lost-found/${id}`, {
            method: 'DELETE',
        });
    }

    async getLostFoundMatches(id) {
        return this.request(`/lost-found/${id}/matches`);
    }
}

// Export singleton instance
const api = new ApiService();
export default api;
