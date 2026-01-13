const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' })); // Allow large base64 images
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

// Database setup
const db = new sqlite3.Database('./gym_system.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    createTables();
  }
});

// Create tables
function createTables() {
  // Gym settings table
  db.run(`
    CREATE TABLE IF NOT EXISTS gym_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gym_name TEXT,
      phone TEXT,
      location TEXT,
      gym_logo TEXT,
      social_media TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating gym_settings table:', err.message);
    } else {
      console.log('gym_settings table ready.');
      // Insert default data if table is empty
      db.get('SELECT COUNT(*) as count FROM gym_settings', [], (err, row) => {
        if (err) {
          console.error('Error checking gym_settings:', err.message);
        } else if (row.count === 0) {
          db.run(`
            INSERT INTO gym_settings (gym_name, phone, location, gym_logo, social_media)
            VALUES (?, ?, ?, ?, ?)
          `, ['Click Group', '', '', '', '[]'], function(err) {
            if (err) {
              console.error('Error inserting default gym settings:', err.message);
            } else {
              console.log('Default gym settings inserted.');
            }
          });
        }
      });
    }
  });

  // Users table for authentication
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT,
      role TEXT DEFAULT 'user',
      permissions TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating users table:', err.message);
    } else {
      console.log('users table ready.');
      // Insert default admin user
      db.get('SELECT COUNT(*) as count FROM users WHERE username = ?', ['admin'], (err, row) => {
        if (err) {
          console.error('Error checking users:', err.message);
        } else if (row.count === 0) {
          db.run(`
            INSERT INTO users (username, password, role, permissions)
            VALUES (?, ?, ?, ?)
          `, ['admin', 'admin123', 'super_admin', '["dashboard","members","billing","reports","settings","gym","swim","massage","crossfit","locker_room"]'], function(err) {
            if (err) {
              console.error('Error inserting default user:', err.message);
            } else {
              console.log('Default admin user created: admin/admin123');
            }
          });
        }
      });
    }
  });
}

// Routes

// Get gym settings
app.get('/api/settings', (req, res) => {
  db.get('SELECT * FROM gym_settings ORDER BY id DESC LIMIT 1', [], (err, row) => {
    if (err) {
      console.error('Error fetching settings:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    if (row) {
      // Parse social_media if it's a string
      if (typeof row.social_media === 'string') {
        try {
          row.social_media = JSON.parse(row.social_media);
        } catch (e) {
          row.social_media = [];
        }
      }
      res.json(row);
    } else {
      res.json({
        gym_name: 'Click Group',
        phone: '',
        location: '',
        gym_logo: '',
        social_media: []
      });
    }
  });
});

// Save gym settings
app.post('/api/settings', (req, res) => {
  const { gym_name, phone, location, gym_logo, social_media } = req.body;

  // Convert social_media to JSON string if it's an array
  const socialMediaStr = Array.isArray(social_media) ? JSON.stringify(social_media) : social_media;

  // Check if settings exist
  db.get('SELECT id FROM gym_settings ORDER BY id DESC LIMIT 1', [], (err, row) => {
    if (err) {
      console.error('Error checking settings:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }

    if (row) {
      // Update existing
      db.run(`
        UPDATE gym_settings
        SET gym_name = ?, phone = ?, location = ?, gym_logo = ?, social_media = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [gym_name, phone, location, gym_logo, socialMediaStr, row.id], function(err) {
        if (err) {
          console.error('Error updating settings:', err.message);
          return res.status(500).json({ error: 'Failed to update settings' });
        }
        console.log('Settings updated successfully');
        res.json({ message: 'Settings updated successfully', id: row.id });
      });
    } else {
      // Insert new
      db.run(`
        INSERT INTO gym_settings (gym_name, phone, location, gym_logo, social_media)
        VALUES (?, ?, ?, ?, ?)
      `, [gym_name, phone, location, gym_logo, socialMediaStr], function(err) {
        if (err) {
          console.error('Error saving settings:', err.message);
          return res.status(500).json({ error: 'Failed to save settings' });
        }
        console.log('Settings saved successfully');
        res.json({ message: 'Settings saved successfully', id: this.lastID });
      });
    }
  });
});

// Login endpoint
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  db.get('SELECT * FROM users WHERE username = ? AND password = ?', [username, password], (err, row) => {
    if (err) {
      console.error('Login error:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }

    if (row) {
      // Parse permissions
      let permissions = [];
      if (row.permissions) {
        try {
          permissions = JSON.parse(row.permissions);
        } catch (e) {
          permissions = [];
        }
      }

      res.json({
        user: {
          id: row.id,
          username: row.username,
          role: row.role,
          permissions: permissions
        },
        token: 'demo-token-' + row.id // Simple token for demo
      });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });
});

// Mock endpoints for dashboard data
app.get('/api/dashboard-tabs', (req, res) => {
  res.json([
    { id: 1, name: 'dashboard' },
    { id: 2, name: 'members' },
    { id: 3, name: 'billing' },
    { id: 4, name: 'reports' },
    { id: 5, name: 'settings' },
    { id: 6, name: 'gym' },
    { id: 7, name: 'swim' },
    { id: 8, name: 'massage' },
    { id: 9, name: 'crossfit' },
    { id: 10, name: 'locker_room' }
  ]);
});

app.get('/api/dashboard-stats', (req, res) => {
  res.json({
    daily_visitors_male: 25,
    daily_visitors_female: 20,
    active_members_male: 150,
    active_members_female: 120,
    expiring_soon: 5
  });
});

app.get('/api/expiring-members', (req, res) => {
  res.json([
    { name: 'John Doe', gender: 'male', expiry_date: '2026-01-15' },
    { name: 'Jane Smith', gender: 'female', expiry_date: '2026-01-16' }
  ]);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Database file: gym_system.db');
});
