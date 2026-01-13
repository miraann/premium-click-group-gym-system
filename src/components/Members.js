import React, { useState } from 'react';
import './Dashboard.css'; // Shared styles

const Members = () => {
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data matching your screenshot
  const members = [
    { id: 1, name: 'Rawa Rahman', phone: '45654624', cardId: '66246123463', location: 'Sulaymaniyah - Ibrahim ahmad', status: 'Active' },
    { id: 2, name: 'Bob Johnson', phone: '1112223333', cardId: '', location: '', status: 'Active' },
    { id: 3, name: 'Alan Ahmadd', phone: '0987654321', cardId: '', location: '', status: 'Inactive' },
  ];

  return (
    <div className="members-management">
      <div className="members-header-container">
        <h2 className="premium-title">MEMBERS MANAGEMENT</h2>
        <button className="add-member-btn" onClick={() => alert('Add New Member functionality coming soon!')}>Add New Member</button>
      </div>

      <input
        type="text"
        className="search-bar"
        placeholder="Quick Search (Name, Phone, Gym Card ID)"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <div className="members-table-wrapper">
        <table className="premium-table">
          <thead>
            <tr>
              <th>PHOTO</th>
              <th>NAME</th>
              <th>PHONE</th>
              <th>GYM CARD ID</th>
              <th>LOCATION</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <td><div className="member-photo-placeholder">👤</div></td>
                <td>{member.name}</td>
                <td>{member.phone}</td>
                <td className="card-id-text">{member.cardId}</td>
                <td><span className="location-badge">{member.location}</span></td>
                <td>
                  <span className={`status-pill ${member.status.toLowerCase()}`}>
                    {member.status}
                  </span>
                </td>
                <td className="action-cells">
                  <button className="btn-edit">✏️</button>
                  <button className="btn-view">📊</button>
                  <button className="btn-delete">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Members;
