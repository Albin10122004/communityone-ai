import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { Pool } = pg;

// Create a connection pool to Neon PostgreSQL
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

// Test database connection
export const testConnection = async () => {
    try {
        const client = await pool.connect();
        const result = await client.query('SELECT NOW()');
        client.release();
        console.log('✅ Database connected successfully at:', result.rows[0].now);
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        return false;
    }
};

// Initialize database tables
export const initializeDatabase = async () => {
    const client = await pool.connect();
    try {
        // Create tables for the CommunityOne application
        await client.query(`
            -- Users table
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                uid VARCHAR(255) UNIQUE NOT NULL,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255),
                role VARCHAR(100),
                role_id VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Road reports table
            CREATE TABLE IF NOT EXISTS road_reports (
                id SERIAL PRIMARY KEY,
                user_id VARCHAR(255),
                type VARCHAR(100) NOT NULL,
                location TEXT NOT NULL,
                description TEXT,
                severity VARCHAR(50) DEFAULT 'Medium',
                status VARCHAR(50) DEFAULT 'Reported',
                upvotes INTEGER DEFAULT 0,
                latitude DECIMAL(10, 8),
                longitude DECIMAL(11, 8),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Health profiles table
            CREATE TABLE IF NOT EXISTS health_profiles (
                id SERIAL PRIMARY KEY,
                user_id VARCHAR(255),
                family_id VARCHAR(255),
                member_name VARCHAR(255) NOT NULL,
                age INTEGER,
                gender VARCHAR(20),
                blood_group VARCHAR(10),
                health_conditions TEXT[],
                vaccinations JSONB DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Food bank donations table
            CREATE TABLE IF NOT EXISTS food_donations (
                id SERIAL PRIMARY KEY,
                donor_id VARCHAR(255),
                donor_name VARCHAR(255),
                food_type VARCHAR(100) NOT NULL,
                quantity VARCHAR(100),
                expiry_date DATE,
                pickup_location TEXT,
                status VARCHAR(50) DEFAULT 'Available',
                claimed_by VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Emergency alerts table
            CREATE TABLE IF NOT EXISTS emergency_alerts (
                id SERIAL PRIMARY KEY,
                reporter_id VARCHAR(255),
                reporter_name VARCHAR(255),
                alert_type VARCHAR(100) NOT NULL,
                description TEXT,
                location TEXT,
                severity VARCHAR(50) DEFAULT 'Medium',
                status VARCHAR(50) DEFAULT 'Active',
                latitude DECIMAL(10, 8),
                longitude DECIMAL(11, 8),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                resolved_at TIMESTAMP
            );

            -- Civic issues table
            CREATE TABLE IF NOT EXISTS civic_issues (
                id SERIAL PRIMARY KEY,
                reporter_id VARCHAR(255),
                issue_type VARCHAR(100) NOT NULL,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                location TEXT,
                status VARCHAR(50) DEFAULT 'Pending',
                priority VARCHAR(50) DEFAULT 'Normal',
                assigned_to VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                resolved_at TIMESTAMP
            );

            -- Scheme applications table
            CREATE TABLE IF NOT EXISTS scheme_applications (
                id SERIAL PRIMARY KEY,
                applicant_id VARCHAR(255),
                applicant_name VARCHAR(255),
                scheme_name VARCHAR(255) NOT NULL,
                scheme_category VARCHAR(100),
                status VARCHAR(50) DEFAULT 'Pending',
                documents JSONB DEFAULT '[]',
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                processed_at TIMESTAMP
            );

            -- Activity log table
            CREATE TABLE IF NOT EXISTS activity_log (
                id SERIAL PRIMARY KEY,
                user_id VARCHAR(255),
                action VARCHAR(100) NOT NULL,
                entity_type VARCHAR(100),
                entity_id INTEGER,
                details JSONB,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Lost and Found items table
            CREATE TABLE IF NOT EXISTS lost_found_items (
                id SERIAL PRIMARY KEY,
                reporter_id VARCHAR(255),
                reporter_name VARCHAR(255),
                item_type VARCHAR(50) NOT NULL CHECK (item_type IN ('lost', 'found')),
                category VARCHAR(100) NOT NULL,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                brand VARCHAR(100),
                color VARCHAR(100),
                location TEXT NOT NULL,
                location_details TEXT,
                contact_phone VARCHAR(20),
                contact_email VARCHAR(255),
                status VARCHAR(50) DEFAULT 'Active',
                matched_item_id INTEGER REFERENCES lost_found_items(id),
                match_confidence INTEGER,
                image_url TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                resolved_at TIMESTAMP
            );

            -- Blood donors table
            CREATE TABLE IF NOT EXISTS blood_donors (
                id SERIAL PRIMARY KEY,
                user_id VARCHAR(255),
                name VARCHAR(255) NOT NULL,
                blood_type VARCHAR(10) NOT NULL,
                phone VARCHAR(20),
                email VARCHAR(255),
                location TEXT,
                latitude DECIMAL(10, 8),
                longitude DECIMAL(11, 8),
                last_donation_date DATE,
                total_donations INTEGER DEFAULT 0,
                available BOOLEAN DEFAULT true,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Blood requests table
            CREATE TABLE IF NOT EXISTS blood_requests (
                id SERIAL PRIMARY KEY,
                requester_id VARCHAR(255),
                requester_name VARCHAR(255),
                blood_type VARCHAR(10) NOT NULL,
                units INTEGER NOT NULL,
                urgency VARCHAR(50) DEFAULT 'Normal',
                hospital VARCHAR(255),
                location TEXT,
                latitude DECIMAL(10, 8),
                longitude DECIMAL(11, 8),
                contact_phone VARCHAR(20),
                contact_email VARCHAR(255),
                status VARCHAR(50) DEFAULT 'Active',
                fulfilled_by VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                resolved_at TIMESTAMP
            );

            -- Blood donation camps table
            CREATE TABLE IF NOT EXISTS blood_camps (
                id SERIAL PRIMARY KEY,
                organizer_id VARCHAR(255),
                camp_name VARCHAR(255) NOT NULL,
                location TEXT NOT NULL,
                camp_date DATE NOT NULL,
                start_time TIME,
                end_time TIME,
                registered_donors INTEGER DEFAULT 0,
                target_donors INTEGER,
                status VARCHAR(50) DEFAULT 'Scheduled',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Pregnancy tracking table
            CREATE TABLE IF NOT EXISTS pregnancy_tracking (
                id SERIAL PRIMARY KEY,
                family_id VARCHAR(255),
                mother_name VARCHAR(255) NOT NULL,
                age INTEGER,
                pregnancy_week INTEGER,
                next_checkup DATE,
                risk_level VARCHAR(50) DEFAULT 'Low',
                asha_worker VARCHAR(255),
                asha_phone VARCHAR(20),
                notes TEXT,
                status VARCHAR(50) DEFAULT 'Active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                delivery_date DATE
            );

            -- Vaccination schedule table
            CREATE TABLE IF NOT EXISTS vaccination_schedule (
                id SERIAL PRIMARY KEY,
                family_id VARCHAR(255),
                child_name VARCHAR(255) NOT NULL,
                age_months INTEGER,
                vaccine_name VARCHAR(255) NOT NULL,
                vaccine_dose VARCHAR(50),
                scheduled_date DATE NOT NULL,
                status VARCHAR(50) DEFAULT 'Scheduled',
                administered_date DATE,
                administered_by VARCHAR(255),
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Family health profiles table
            CREATE TABLE IF NOT EXISTS family_health_profiles (
                id SERIAL PRIMARY KEY,
                family_id VARCHAR(255) UNIQUE NOT NULL,
                family_name VARCHAR(255) NOT NULL,
                total_members INTEGER DEFAULT 0,
                active_pregnancies INTEGER DEFAULT 0,
                pending_vaccinations INTEGER DEFAULT 0,
                risk_level VARCHAR(50) DEFAULT 'Low',
                asha_worker VARCHAR(255),
                location TEXT,
                contact_phone VARCHAR(20),
                last_visit_date DATE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log('✅ Database tables initialized successfully');
        return true;
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        throw error;
    } finally {
        client.release();
    }
};

// Generic query function
export const query = async (text, params) => {
    const start = Date.now();
    try {
        const result = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log('📊 Query executed', { text: text.substring(0, 50), duration, rows: result.rowCount });
        return result;
    } catch (error) {
        console.error('❌ Query error:', error.message);
        throw error;
    }
};

// Get a client for transactions
export const getClient = async () => {
    return await pool.connect();
};

export default pool;
