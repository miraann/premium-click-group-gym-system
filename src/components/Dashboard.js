import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Members from './Members';
import Billing from './Billing';
import Reports from './Reports';
import Settings from './Settings';
import Gym from './Gym';
import Swim from './Swim';
import Massage from './Massage';
import Crossfit from './Crossfit';
import LockerRoom from './LockerRoom';
import './Dashboard.css';

const Dashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [tabs, setTabs] = useState([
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
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    daily_visitors_male: 25,
    daily_visitors_female: 20,
    active_members_male: 150,
    active_members_female: 120,
    expiring_soon: 5
  });
  const [expiringMembers, setExpiringMembers] = useState([
    { name: 'John Doe', gender: 'male', expiry_date: '2026-01-15' },
    { name: 'Jane Smith', gender: 'female', expiry_date: '2026-01-16' }
  ]);
  const [gymSettings, setGymSettings] = useState({
    gym_name: 'CLICK GROUP',
    gym_image: null
  });

  const fetchTabs = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/dashboard-tabs?_t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      let filteredTabs = response.data;

      if (user.role !== 'super_admin') {
        filteredTabs = response.data.filter(tab =>
          user.permissions && user.permissions.includes(tab.name)
        );
      }

      setTabs(filteredTabs);
      if (filteredTabs.length > 0 && !activeTab) {
        setActiveTab(filteredTabs[0].name);
      }
    } catch (err) {
      console.error('Error fetching tabs:', err);
    }
  }, [user.role, user.permissions, activeTab]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/dashboard-stats?_t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const fetchExpiringMembers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/expiring-members?_t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setExpiringMembers(response.data);
    } catch (err) {
      console.error('Error fetching expiring members:', err);
    }
  };

  const fetchGymSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/settings?_t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = response.data;
      if (typeof data.social_media === 'string') {
        try {
          data.social_media = JSON.parse(data.social_media);
        } catch (e) {
          data.social_media = [];
        }
      } else if (!Array.isArray(data.social_media)) {
        data.social_media = [];
      }
      setGymSettings(data);
    } catch (err) {
      console.error('Error fetching gym settings:', err);
    }
  };

  useEffect(() => {
    fetchTabs();
    if (activeTab === 'dashboard') {
      fetchStats();
      fetchExpiringMembers();
    }
    fetchGymSettings();
  }, [activeTab, fetchTabs]);

  const renderTabContent = () => {
    return (
      <>
        <div style={{ display: activeTab === 'dashboard' ? 'block' : 'none' }}>
          <div className="dashboard-overview">
            <h2>Welcome to {gymSettings.gym_name || 'Gym & Spa'} Dashboard</h2>
            <p>Overview of your gym operations and key metrics.</p>

            <div className="overview-content">
              <div className="overview-section">
                <h3>Quick Actions</h3>
                <div className="quick-actions">
                  <button onClick={() => setActiveTab('members')} className="vip-action-btn">
                    <span className="action-icon">👥</span>
                    <span className="action-text">Manage Members</span>
                  </button>
                  <button onClick={() => setActiveTab('billing')} className="vip-action-btn">
                    <span className="action-icon">🧾</span>
                    <span className="action-text">View Billing</span>
                  </button>
                  <button onClick={() => setActiveTab('reports')} className="vip-action-btn">
                    <span className="action-icon">📊</span>
                    <span className="action-text">Generate Reports</span>
                  </button>
                </div>
              </div>

              <div className="stats-cards">
                <div className="stat-card glassmorphism daily-visitors">
                  <div className="card-icon male">♂</div>
                  <h3>Daily Visitors</h3>
                  <p>{(stats.daily_visitors_male || 0) + (stats.daily_visitors_female || 0)}</p>
                  <div className="sub-stats">
                    <span className="male">M: {stats.daily_visitors_male || 0}</span>
                    <span className="female">F: {stats.daily_visitors_female || 0}</span>
                  </div>
                </div>
                <div className="stat-card glassmorphism active-members">
                  <div className="card-icon">👥</div>
                  <h3>Active Members</h3>
                  <p>{(stats.active_members_male || 0) + (stats.active_members_female || 0)}</p>
                  <div className="sub-stats">
                    <span className="male">M: {stats.active_members_male || 0}</span>
                    <span className="female">F: {stats.active_members_female || 0}</span>
                  </div>
                </div>
                <div className="stat-card glassmorphism expiring-soon">
                  <div className="card-icon">⚠</div>
                  <h3>Expiring Soon</h3>
                  <p>{stats.expiring_soon || 0}</p>
                  <div className="sub-stats">
                    <small>Within 3 days</small>
                  </div>
                </div>
              </div>

              <div className="overview-section">
                <h3 className="priority-renewals-header">
                  <span className="pulsing-dot"></span>
                  Priority Renewals (Next 5 Days)
                </h3>
                {expiringMembers.length > 0 ? (
                  <div className="expiring-members-list glassmorphism">
                    {expiringMembers.map((member, index) => {
                      const expiryDate = new Date(member.expiry_date);
                      const today = new Date();
                      const daysRemaining = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
                      const isCritical = daysRemaining <= 2;

                      return (
                        <div key={index} className="expiring-member-item">
                          <div className="member-info">
                            <span className="member-name" style={{ color: '#3498db', fontWeight: '600' }}>
                              {member.name}
                            </span>
                            <span className="member-gender">
                              {member.gender === 'male' ? '♂' : '♀'}
                            </span>
                          </div>
                          <div className="member-details">
                            <span className={`days-badge ${isCritical ? 'critical' : ''}`}>
                              {daysRemaining} day{daysRemaining !== 1 ? 's' : ''} left
                            </span>
                            <span className="member-expiry">
                              {expiryDate.toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="no-expiring-members-premium glassmorphism">
                    <span className="sparkle-icon">✨</span>
                    <span className="premium-text">All memberships are up to date</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Module Tabs */}
        <div style={{ display: activeTab === 'gym' ? 'block' : 'none' }}><Gym /></div>
        <div style={{ display: activeTab === 'swim' ? 'block' : 'none' }}><Swim /></div>
        <div style={{ display: activeTab === 'massage' ? 'block' : 'none' }}><Massage /></div>
        <div style={{ display: activeTab === 'crossfit' ? 'block' : 'none' }}><Crossfit /></div>
        <div style={{ display: activeTab === 'locker_room' ? 'block' : 'none' }}><LockerRoom user={user} /></div>
        <div style={{ display: activeTab === 'members' ? 'block' : 'none' }}><Members /></div>
        <div style={{ display: activeTab === 'billing' ? 'block' : 'none' }}><Billing /></div>
        <div style={{ display: activeTab === 'reports' ? 'block' : 'none' }}><Reports /></div>
        <div style={{ display: activeTab === 'settings' ? 'block' : 'none' }}><Settings /></div>
      </>
    );
  };

  return (
    <div className="dashboard">
      <aside className="dashboard-sidebar glassmorphism">
        <div className="sidebar-header">
          <div className="gym-branding">
            {gymSettings.gym_logo && (
              <img src={gymSettings.gym_logo} alt="Gym Logo" className="gym-logo-centered" />
            )}
            {gymSettings.gym_name && gymSettings.gym_name !== 'Click Group' && (
              <p className="gym-name">{gymSettings.gym_name}</p>
            )}
            <h2>Click Group</h2>
            <p className="brand-subtitle">Your digital system provider</p>
          </div>
          <div className="user-profile">
            <div className="user-avatar">
              <div className="avatar-placeholder">
                {user.username.charAt(0).toUpperCase()}
              </div>
            </div>
            <div className="user-details">
              <div className="user-name">{user.username}</div>
              <div className="user-role">{user.role}</div>
            </div>
            <button onClick={onLogout} className="logout-btn">Logout</button>
          </div>
        </div>
        <nav className="sidebar-nav">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={activeTab === tab.name ? 'active' : ''}
              onClick={() => setActiveTab(tab.name)}
            >
              {tab.name.replace('_', ' ').toUpperCase()}
            </button>
          ))}
          {user.role === 'super_admin' && (
            <div className="admin-section">
              <button className="system-admin-btn" onClick={() => navigate('/admin-portal-secure')}>
                 SYSTEM ADMIN
              </button>
            </div>
          )}
        </nav>
      </aside>
      <main className="dashboard-main">
        <header className="dashboard-header glassmorphism">
          <h1>{activeTab.replace('_', ' ').toUpperCase()}</h1>
        </header>
        <div className="dashboard-content">
          {renderTabContent()}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
