import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testConnection, initializeDatabase, query } from './db.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', async (req, res) => {
    const dbConnected = await testConnection();
    res.json({
        status: 'ok',
        database: dbConnected ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
});

// Initialize database tables
app.post('/api/db/init', async (req, res) => {
    try {
        await initializeDatabase();
        res.json({ success: true, message: 'Database initialized successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============== USER ROUTES ==============
app.post('/api/users', async (req, res) => {
    try {
        const { uid, name, email, role, roleId } = req.body;
        const result = await query(
            `INSERT INTO users (uid, name, email, role, role_id) 
             VALUES ($1, $2, $3, $4, $5) 
             ON CONFLICT (uid) DO UPDATE SET name = $2, email = $3, role = $4, role_id = $5, updated_at = CURRENT_TIMESTAMP
             RETURNING *`,
            [uid, name, email, role, roleId]
        );
        res.json({ success: true, user: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/users/:uid', async (req, res) => {
    try {
        const result = await query('SELECT * FROM users WHERE uid = $1', [req.params.uid]);
        res.json({ success: true, user: result.rows[0] || null });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============== ROAD REPORTS ROUTES ==============
app.get('/api/road-reports', async (req, res) => {
    try {
        const result = await query('SELECT * FROM road_reports ORDER BY created_at DESC');
        res.json({ success: true, reports: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/road-reports', async (req, res) => {
    try {
        const { userId, type, location, description, severity, latitude, longitude } = req.body;
        const result = await query(
            `INSERT INTO road_reports (user_id, type, location, description, severity, latitude, longitude) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [userId, type, location, description, severity || 'Medium', latitude, longitude]
        );
        res.json({ success: true, report: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/road-reports/:id/upvote', async (req, res) => {
    try {
        const result = await query(
            'UPDATE road_reports SET upvotes = upvotes + 1 WHERE id = $1 RETURNING *',
            [req.params.id]
        );
        res.json({ success: true, report: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/road-reports/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const result = await query(
            'UPDATE road_reports SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [status, req.params.id]
        );
        res.json({ success: true, report: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============== HEALTH PROFILES ROUTES ==============
app.get('/api/health-profiles', async (req, res) => {
    try {
        const result = await query('SELECT * FROM health_profiles ORDER BY created_at DESC');
        res.json({ success: true, profiles: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/health-profiles', async (req, res) => {
    try {
        const { userId, familyId, memberName, age, gender, bloodGroup, healthConditions, vaccinations } = req.body;
        const result = await query(
            `INSERT INTO health_profiles (user_id, family_id, member_name, age, gender, blood_group, health_conditions, vaccinations) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [userId, familyId, memberName, age, gender, bloodGroup, healthConditions || [], JSON.stringify(vaccinations || [])]
        );
        res.json({ success: true, profile: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============== FOOD DONATIONS ROUTES ==============
app.get('/api/food-donations', async (req, res) => {
    try {
        const result = await query('SELECT * FROM food_donations ORDER BY created_at DESC');
        res.json({ success: true, donations: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/food-donations', async (req, res) => {
    try {
        const { donorId, donorName, foodType, quantity, expiryDate, pickupLocation } = req.body;
        const result = await query(
            `INSERT INTO food_donations (donor_id, donor_name, food_type, quantity, expiry_date, pickup_location) 
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [donorId, donorName, foodType, quantity, expiryDate, pickupLocation]
        );
        res.json({ success: true, donation: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/food-donations/:id/claim', async (req, res) => {
    try {
        const { claimedBy } = req.body;
        const result = await query(
            `UPDATE food_donations SET status = 'Claimed', claimed_by = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
            [claimedBy, req.params.id]
        );
        res.json({ success: true, donation: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============== EMERGENCY ALERTS ROUTES ==============
app.get('/api/emergency-alerts', async (req, res) => {
    try {
        const result = await query('SELECT * FROM emergency_alerts ORDER BY created_at DESC');
        res.json({ success: true, alerts: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/emergency-alerts', async (req, res) => {
    try {
        const { reporterId, reporterName, alertType, description, location, severity, latitude, longitude } = req.body;
        const result = await query(
            `INSERT INTO emergency_alerts (reporter_id, reporter_name, alert_type, description, location, severity, latitude, longitude) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [reporterId, reporterName, alertType, description, location, severity || 'Medium', latitude, longitude]
        );
        res.json({ success: true, alert: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/emergency-alerts/:id/resolve', async (req, res) => {
    try {
        const result = await query(
            `UPDATE emergency_alerts SET status = 'Resolved', resolved_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`,
            [req.params.id]
        );
        res.json({ success: true, alert: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============== CIVIC ISSUES ROUTES ==============
app.get('/api/civic-issues', async (req, res) => {
    try {
        const result = await query('SELECT * FROM civic_issues ORDER BY created_at DESC');
        res.json({ success: true, issues: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/civic-issues', async (req, res) => {
    try {
        const { reporterId, issueType, title, description, location, priority } = req.body;
        const result = await query(
            `INSERT INTO civic_issues (reporter_id, issue_type, title, description, location, priority) 
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [reporterId, issueType, title, description, location, priority || 'Normal']
        );
        res.json({ success: true, issue: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============== SCHEME APPLICATIONS ROUTES ==============
app.get('/api/scheme-applications', async (req, res) => {
    try {
        const result = await query('SELECT * FROM scheme_applications ORDER BY created_at DESC');
        res.json({ success: true, applications: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/scheme-applications', async (req, res) => {
    try {
        const { applicantId, applicantName, schemeName, schemeCategory, documents, notes } = req.body;
        const result = await query(
            `INSERT INTO scheme_applications (applicant_id, applicant_name, scheme_name, scheme_category, documents, notes) 
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [applicantId, applicantName, schemeName, schemeCategory, JSON.stringify(documents || []), notes]
        );
        res.json({ success: true, application: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============== ACTIVITY LOG ROUTES ==============
app.post('/api/activity-log', async (req, res) => {
    try {
        const { userId, action, entityType, entityId, details } = req.body;
        const result = await query(
            `INSERT INTO activity_log (user_id, action, entity_type, entity_id, details) 
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [userId, action, entityType, entityId, JSON.stringify(details || {})]
        );
        res.json({ success: true, log: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/activity-log', async (req, res) => {
    try {
        const { userId, limit = 50 } = req.query;
        let queryText = 'SELECT * FROM activity_log';
        let params = [];

        if (userId) {
            queryText += ' WHERE user_id = $1';
            params.push(userId);
        }
        queryText += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1);
        params.push(limit);

        const result = await query(queryText, params);
        res.json({ success: true, logs: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============== LOST AND FOUND ROUTES ==============
app.get('/api/lost-found', async (req, res) => {
    try {
        const { type, status } = req.query;
        let queryText = 'SELECT * FROM lost_found_items';
        let params = [];
        let conditions = [];

        if (type) {
            conditions.push(`item_type = $${params.length + 1}`);
            params.push(type);
        }
        if (status) {
            conditions.push(`status = $${params.length + 1}`);
            params.push(status);
        }

        if (conditions.length > 0) {
            queryText += ' WHERE ' + conditions.join(' AND ');
        }
        queryText += ' ORDER BY created_at DESC';

        const result = await query(queryText, params);
        res.json({ success: true, items: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/lost-found', async (req, res) => {
    try {
        const {
            reporterId, reporterName, itemType, category, title, description,
            brand, color, location, locationDetails, contactPhone, contactEmail, imageUrl
        } = req.body;

        const result = await query(
            `INSERT INTO lost_found_items (
                reporter_id, reporter_name, item_type, category, title, description,
                brand, color, location, location_details, contact_phone, contact_email, image_url
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *`,
            [reporterId, reporterName, itemType, category, title, description,
                brand, color, location, locationDetails, contactPhone, contactEmail, imageUrl]
        );
        res.json({ success: true, item: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/lost-found/:id', async (req, res) => {
    try {
        const result = await query('SELECT * FROM lost_found_items WHERE id = $1', [req.params.id]);
        res.json({ success: true, item: result.rows[0] || null });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/lost-found/:id', async (req, res) => {
    try {
        const { title, description, brand, color, location, locationDetails, contactPhone, contactEmail, status } = req.body;
        const result = await query(
            `UPDATE lost_found_items SET 
                title = COALESCE($1, title),
                description = COALESCE($2, description),
                brand = COALESCE($3, brand),
                color = COALESCE($4, color),
                location = COALESCE($5, location),
                location_details = COALESCE($6, location_details),
                contact_phone = COALESCE($7, contact_phone),
                contact_email = COALESCE($8, contact_email),
                status = COALESCE($9, status),
                updated_at = CURRENT_TIMESTAMP
             WHERE id = $10 RETURNING *`,
            [title, description, brand, color, location, locationDetails, contactPhone, contactEmail, status, req.params.id]
        );
        res.json({ success: true, item: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/lost-found/:id/match', async (req, res) => {
    try {
        const { matchedItemId, matchConfidence } = req.body;
        const result = await query(
            `UPDATE lost_found_items SET 
                matched_item_id = $1, 
                match_confidence = $2,
                status = 'Matched',
                updated_at = CURRENT_TIMESTAMP
             WHERE id = $3 RETURNING *`,
            [matchedItemId, matchConfidence, req.params.id]
        );
        res.json({ success: true, item: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/lost-found/:id/resolve', async (req, res) => {
    try {
        const result = await query(
            `UPDATE lost_found_items SET 
                status = 'Resolved',
                resolved_at = CURRENT_TIMESTAMP,
                updated_at = CURRENT_TIMESTAMP
             WHERE id = $1 RETURNING *`,
            [req.params.id]
        );
        res.json({ success: true, item: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.delete('/api/lost-found/:id', async (req, res) => {
    try {
        await query('DELETE FROM lost_found_items WHERE id = $1', [req.params.id]);
        res.json({ success: true, message: 'Item deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get potential AI matches for a lost/found item
app.get('/api/lost-found/:id/matches', async (req, res) => {
    try {
        const item = await query('SELECT * FROM lost_found_items WHERE id = $1', [req.params.id]);
        if (!item.rows[0]) {
            return res.status(404).json({ success: false, error: 'Item not found' });
        }

        const currentItem = item.rows[0];
        const oppositeType = currentItem.item_type === 'lost' ? 'found' : 'lost';

        // Find potential matches based on category and keywords
        const matches = await query(
            `SELECT *, 
                CASE 
                    WHEN LOWER(category) = LOWER($1) AND LOWER(color) = LOWER($2) THEN 95
                    WHEN LOWER(category) = LOWER($1) AND LOWER(brand) = LOWER($3) THEN 90
                    WHEN LOWER(category) = LOWER($1) THEN 75
                    ELSE 50
                END as confidence
             FROM lost_found_items 
             WHERE item_type = $4 
               AND status = 'Active'
               AND LOWER(category) = LOWER($1)
             ORDER BY confidence DESC, created_at DESC
             LIMIT 10`,
            [currentItem.category, currentItem.color || '', currentItem.brand || '', oppositeType]
        );

        res.json({ success: true, matches: matches.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============== BLOOD DONATION ROUTES ==============
// Blood Donors
app.get('/api/blood-donors', async (req, res) => {
    try {
        const { bloodType } = req.query;
        let queryText = 'SELECT * FROM blood_donors WHERE available = true';
        let params = [];

        if (bloodType) {
            queryText += ' AND blood_type = $1';
            params.push(bloodType);
        }
        queryText += ' ORDER BY created_at DESC';

        const result = await query(queryText, params);
        res.json({ success: true, donors: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/blood-donors', async (req, res) => {
    try {
        const { userId, name, bloodType, phone, email, location, latitude, longitude } = req.body;
        const result = await query(
            `INSERT INTO blood_donors (user_id, name, blood_type, phone, email, location, latitude, longitude) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [userId, name, bloodType, phone, email, location, latitude, longitude]
        );
        res.json({ success: true, donor: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/blood-donors/:id', async (req, res) => {
    try {
        const { available, lastDonationDate } = req.body;
        const result = await query(
            `UPDATE blood_donors SET 
                available = COALESCE($1, available),
                last_donation_date = COALESCE($2, last_donation_date),
                total_donations = CASE WHEN $2 IS NOT NULL THEN total_donations + 1 ELSE total_donations END,
                updated_at = CURRENT_TIMESTAMP
             WHERE id = $3 RETURNING *`,
            [available, lastDonationDate, req.params.id]
        );
        res.json({ success: true, donor: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Blood Requests
app.get('/api/blood-requests', async (req, res) => {
    try {
        const result = await query('SELECT * FROM blood_requests WHERE status = \'Active\' ORDER BY created_at DESC');
        res.json({ success: true, requests: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/blood-requests', async (req, res) => {
    try {
        const { requesterId, requesterName, bloodType, units, urgency, hospital, location, latitude, longitude, contactPhone, contactEmail } = req.body;
        const result = await query(
            `INSERT INTO blood_requests (requester_id, requester_name, blood_type, units, urgency, hospital, location, latitude, longitude, contact_phone, contact_email) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
            [requesterId, requesterName, bloodType, units, urgency || 'Normal', hospital, location, latitude, longitude, contactPhone, contactEmail]
        );
        res.json({ success: true, request: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/blood-requests/:id/respond', async (req, res) => {
    try {
        const { fulfilledBy } = req.body;
        const result = await query(
            `UPDATE blood_requests SET 
                status = 'Fulfilled',
                fulfilled_by = $1,
                resolved_at = CURRENT_TIMESTAMP
             WHERE id = $2 RETURNING *`,
            [fulfilledBy, req.params.id]
        );
        res.json({ success: true, request: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Blood Camps
app.get('/api/blood-camps', async (req, res) => {
    try {
        const result = await query('SELECT * FROM blood_camps ORDER BY camp_date DESC');
        res.json({ success: true, camps: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/blood-camps', async (req, res) => {
    try {
        const { organizerId, campName, location, campDate, startTime, endTime, targetDonors } = req.body;
        const result = await query(
            `INSERT INTO blood_camps (organizer_id, camp_name, location, camp_date, start_time, end_time, target_donors) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [organizerId, campName, location, campDate, startTime, endTime, targetDonors]
        );
        res.json({ success: true, camp: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/blood-camps/:id/register', async (req, res) => {
    try {
        const result = await query(
            'UPDATE blood_camps SET registered_donors = registered_donors + 1 WHERE id = $1 RETURNING *',
            [req.params.id]
        );
        res.json({ success: true, camp: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============== HEALTH & ASHA ROUTES ==============
// Family Health Profiles
app.get('/api/family-health-profiles', async (req, res) => {
    try {
        const result = await query('SELECT * FROM family_health_profiles ORDER BY created_at DESC');
        res.json({ success: true, families: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/family-health-profiles', async (req, res) => {
    try {
        const { familyId, familyName, totalMembers, ashaWorker, location, contactPhone } = req.body;
        const result = await query(
            `INSERT INTO family_health_profiles (family_id, family_name, total_members, asha_worker, location, contact_phone) 
             VALUES ($1, $2, $3, $4, $5, $6) 
             ON CONFLICT (family_id) DO UPDATE SET 
                family_name = $2, total_members = $3, asha_worker = $4, location = $5, contact_phone = $6, updated_at = CURRENT_TIMESTAMP
             RETURNING *`,
            [familyId, familyName, totalMembers, ashaWorker, location, contactPhone]
        );
        res.json({ success: true, family: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/family-health-profiles/:id', async (req, res) => {
    try {
        const result = await query('SELECT * FROM family_health_profiles WHERE id = $1', [req.params.id]);
        res.json({ success: true, family: result.rows[0] || null });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Pregnancy Tracking
app.get('/api/pregnancy-tracking', async (req, res) => {
    try {
        const result = await query('SELECT * FROM pregnancy_tracking WHERE status = \'Active\' ORDER BY next_checkup ASC');
        res.json({ success: true, pregnancies: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/pregnancy-tracking', async (req, res) => {
    try {
        const { familyId, motherName, age, pregnancyWeek, nextCheckup, riskLevel, ashaWorker, ashaPhone, notes } = req.body;
        const result = await query(
            `INSERT INTO pregnancy_tracking (family_id, mother_name, age, pregnancy_week, next_checkup, risk_level, asha_worker, asha_phone, notes) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
            [familyId, motherName, age, pregnancyWeek, nextCheckup, riskLevel || 'Low', ashaWorker, ashaPhone, notes]
        );
        res.json({ success: true, pregnancy: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/pregnancy-tracking/:id', async (req, res) => {
    try {
        const { pregnancyWeek, nextCheckup, riskLevel, notes, status } = req.body;
        const result = await query(
            `UPDATE pregnancy_tracking SET 
                pregnancy_week = COALESCE($1, pregnancy_week),
                next_checkup = COALESCE($2, next_checkup),
                risk_level = COALESCE($3, risk_level),
                notes = COALESCE($4, notes),
                status = COALESCE($5, status),
                updated_at = CURRENT_TIMESTAMP
             WHERE id = $6 RETURNING *`,
            [pregnancyWeek, nextCheckup, riskLevel, notes, status, req.params.id]
        );
        res.json({ success: true, pregnancy: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Vaccination Schedule
app.get('/api/vaccination-schedule', async (req, res) => {
    try {
        const result = await query('SELECT * FROM vaccination_schedule ORDER BY scheduled_date ASC');
        res.json({ success: true, vaccinations: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/vaccination-schedule', async (req, res) => {
    try {
        const { familyId, childName, ageMonths, vaccineName, vaccineDose, scheduledDate, notes } = req.body;
        const result = await query(
            `INSERT INTO vaccination_schedule (family_id, child_name, age_months, vaccine_name, vaccine_dose, scheduled_date, notes) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [familyId, childName, ageMonths, vaccineName, vaccineDose, scheduledDate, notes]
        );
        res.json({ success: true, vaccination: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/vaccination-schedule/:id/complete', async (req, res) => {
    try {
        const { administeredBy } = req.body;
        const result = await query(
            `UPDATE vaccination_schedule SET 
                status = 'Completed',
                administered_date = CURRENT_DATE,
                administered_by = $1,
                updated_at = CURRENT_TIMESTAMP
             WHERE id = $2 RETURNING *`,
            [administeredBy, req.params.id]
        );
        res.json({ success: true, vaccination: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============== GEMINI AI CHATBOT ROUTE ==============
const genAI = new GoogleGenerativeAI(process.env.VITE_GEMINI_API_KEY);

app.post('/api/chat/gemini', async (req, res) => {
    try {
        const { message, userId, conversationHistory } = req.body;

        if (!message) {
            return res.status(400).json({ success: false, error: 'Message is required' });
        }

        // Initialize Gemini model
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        // Build context about CommunityOne platform
        const systemContext = `You are CommunityOne AI Assistant, a helpful chatbot for the CommunityOne platform - a unified community services platform. 

CommunityOne provides the following services:

1. **Blood Donation Network**
   - Register as blood donor
   - Request blood for emergencies
   - Find nearby donors by blood type
   - Blood donation camps
   - Track donation history

2. **Health & ASHA Services**
   - Family health profiles
   - Pregnancy tracking with risk assessment
   - Vaccination schedules for children
   - ASHA worker assignments
   - AI-powered health risk prediction
   - Voice assistant for health queries

3. **Food Bank**
   - Donate surplus food
   - Request food assistance
   - Track food donations
   - Connect donors with recipients

4. **Emergency Alerts**
   - Report emergencies
   - Real-time alert system
   - Community safety notifications

5. **Lost & Found**
   - Report lost items
   - Report found items
   - AI-powered matching system
   - Reunite items with owners

6. **Road & Infrastructure**
   - Report road issues (potholes, damage)
   - Track repair status
   - Accident zone heatmaps
   - Community upvoting system

7. **Civic Issues**
   - Report civic problems
   - Track issue resolution
   - Government scheme applications
   - Community engagement

8. **Waste Management**
   - Schedule waste collection
   - Recycling information
   - Bulk waste disposal

You should:
- Be helpful, friendly, and concise
- Provide accurate information about these services
- Guide users on how to use specific features
- Answer questions about the platform
- Be empathetic when dealing with emergencies
- Use emojis occasionally to be friendly
- If asked about something outside CommunityOne services, politely redirect to platform features

User ID: ${userId || 'guest'}`;

        // Build conversation history for context
        let conversationText = systemContext + '\n\n';

        if (conversationHistory && conversationHistory.length > 0) {
            conversationHistory.slice(-6).forEach(msg => {
                conversationText += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}\n`;
            });
        }

        conversationText += `User: ${message}\nAssistant:`;

        // Generate response
        const result = await model.generateContent(conversationText);
        const response = result.response;
        const text = response.text();

        // Log the interaction
        await query(
            `INSERT INTO activity_log (user_id, action, entity_type, details) 
             VALUES ($1, $2, $3, $4)`,
            [userId || 'guest', 'chat_message', 'gemini_chatbot', JSON.stringify({ message, response: text })]
        );

        res.json({
            success: true,
            response: text,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Gemini chat error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate response',
            details: error.message
        });
    }
});

// ============== STATS ROUTES ==============
app.get('/api/stats', async (req, res) => {
    try {
        const [users, roadReports, healthProfiles, foodDonations, emergencyAlerts, civicIssues, lostFound] = await Promise.all([
            query('SELECT COUNT(*) FROM users'),
            query('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = \'Resolved\') as resolved FROM road_reports'),
            query('SELECT COUNT(*) FROM health_profiles'),
            query('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = \'Available\') as available FROM food_donations'),
            query('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = \'Active\') as active FROM emergency_alerts'),
            query('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = \'Pending\') as pending FROM civic_issues'),
            query(`SELECT 
                COUNT(*) FILTER (WHERE item_type = 'lost') as lost,
                COUNT(*) FILTER (WHERE item_type = 'found') as found,
                COUNT(*) FILTER (WHERE status = 'Resolved') as reunited,
                COUNT(*) FILTER (WHERE status = 'Active') as active
             FROM lost_found_items`)
        ]);

        res.json({
            success: true,
            stats: {
                users: parseInt(users.rows[0].count),
                roadReports: {
                    total: parseInt(roadReports.rows[0].total),
                    resolved: parseInt(roadReports.rows[0].resolved)
                },
                healthProfiles: parseInt(healthProfiles.rows[0].count),
                foodDonations: {
                    total: parseInt(foodDonations.rows[0].total),
                    available: parseInt(foodDonations.rows[0].available)
                },
                emergencyAlerts: {
                    total: parseInt(emergencyAlerts.rows[0].total),
                    active: parseInt(emergencyAlerts.rows[0].active)
                },
                civicIssues: {
                    total: parseInt(civicIssues.rows[0].total),
                    pending: parseInt(civicIssues.rows[0].pending)
                },
                lostFound: {
                    lost: parseInt(lostFound.rows[0].lost || 0),
                    found: parseInt(lostFound.rows[0].found || 0),
                    reunited: parseInt(lostFound.rows[0].reunited || 0),
                    active: parseInt(lostFound.rows[0].active || 0)
                }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Start server
app.listen(PORT, async () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);

    // Test database connection on startup
    const connected = await testConnection();
    if (connected) {
        // Initialize database tables
        try {
            await initializeDatabase();
        } catch (error) {
            console.error('Failed to initialize database tables');
        }
    }
});
