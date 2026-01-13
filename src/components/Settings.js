import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

const Settings = () => {
  const [gymInfo, setGymInfo] = useState({
    gym_name: '',
    phone: '',
    location: '',
    gym_logo: '',
    social_media: [] // Array of {name, link, logo}
  });

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');

  const [loading, setLoading] = useState(false);

  // Fetch saved settings on component mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/settings?_t=' + Date.now(), {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = response.data;

        // Parse social_media if it's a string
        if (typeof data.social_media === 'string') {
          try {
            data.social_media = JSON.parse(data.social_media);
          } catch (e) {
            data.social_media = [];
          }
        } else if (!Array.isArray(data.social_media)) {
          data.social_media = [];
        }

        setGymInfo(data);

        // Set logo preview if logo exists
        if (data.gym_logo) {
          setLogoPreview(data.gym_logo);
        }
      } catch (err) {
        console.error('Error fetching settings:', err);
        // Keep default empty state if fetch fails
      }
    };

    fetchSettings();
  }, []);

  // Handle logo file upload
  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setLogoPreview(reader.result);
        setGymInfo({...gymInfo, gym_logo: reader.result}); // Store base64 in gym_logo
      };
      reader.readAsDataURL(file);
    }
  };

  // Add a new empty social media row
  const addSocialLink = () => {
    setGymInfo({
      ...gymInfo,
      social_media: [...gymInfo.social_media, { name: '', link: '', logo: '' }]
    });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/settings', gymInfo, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Settings saved successfully!');
      // Force a page reload to update the sidebar
      window.location.reload();
    } catch (err) {
      console.error('Save error:', err);
      alert('Error saving settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-container glassmorphism">
      <h2 className="premium-title">GYM INFORMATION</h2>

      <div className="settings-form">
        <div className="input-group">
          <label>Gym Name</label>
          <input
            type="text"
            value={gymInfo.gym_name}
            onChange={(e) => setGymInfo({...gymInfo, gym_name: e.target.value})}
            placeholder="e.g. Click Group Gym"
          />
        </div>

        <div className="input-group">
          <label>Upload Gym Logo</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className="file-input"
          />
          {logoPreview && (
            <div className="logo-preview">
              <img src={logoPreview} alt="Logo Preview" className="preview-image" />
            </div>
          )}
        </div>

        <div className="input-group">
          <label>Phone Number</label>
          <input
            type="text"
            value={gymInfo.phone}
            onChange={(e) => setGymInfo({...gymInfo, phone: e.target.value})}
          />
        </div>

        <div className="input-group">
          <label>Location</label>
          <input
            type="text"
            value={gymInfo.location}
            onChange={(e) => setGymInfo({...gymInfo, location: e.target.value})}
          />
        </div>

        <hr className="gold-divider" />

        <h3>Social Media Links</h3>
        {gymInfo.social_media.map((social, index) => (
          <div key={index} className="social-row">
            <input
              placeholder="Platform (e.g. Instagram)"
              value={social.name}
              onChange={(e) => {
                const newLinks = [...gymInfo.social_media];
                newLinks[index].name = e.target.value;
                setGymInfo({...gymInfo, social_media: newLinks});
              }}
            />
            <input
              placeholder="Link URL"
              value={social.link}
              onChange={(e) => {
                const newLinks = [...gymInfo.social_media];
                newLinks[index].link = e.target.value;
                setGymInfo({...gymInfo, social_media: newLinks});
              }}
            />
          </div>
        ))}

        <button className="add-social-btn" onClick={addSocialLink}>+ Add Social Link</button>

        <button
          className="system-admin-btn save-btn"
          onClick={handleSave}
          disabled={loading}
        >
          {loading ? 'Saving...' : 'SAVE CHANGES'}
        </button>
      </div>
    </div>
  );
};

export default Settings;
