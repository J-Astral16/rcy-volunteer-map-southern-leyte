import React, { useState } from 'react';
import { Plus, Edit3 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function UsersPage() {
  const { db, geoIndex, addUser, updateUser } = useApp();
  const [editing, setEditing] = useState(null);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">User Accounts & Roles</h1>
          <p className="page-subtitle">Manage Super Admin, Chapter Staff, and Viewer login accounts.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() =>
            setEditing({
              isNew: true,
              name: '',
              email: '',
              password: '',
              role: 'Chapter Staff',
              municipality: 'Maasin City',
              status: 'Active',
            })
          }
        >
          <Plus size={15} /> New User
        </button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Assigned LGU</th>
                <th>Status</th>
                <th>Last Login</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {db.users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <div className="user-avatar">{u.initials}</div>
                      <strong>{u.name}</strong>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'Super Admin' ? 'badge-red' : u.role === 'Chapter Staff' ? 'badge-blue' : 'badge-gray'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td>{u.municipality}</td>
                  <td>
                    <span className={`badge ${u.status === 'Active' ? 'badge-green' : 'badge-gray'}`}>{u.status}</span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.lastLogin}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing({ ...u, isNew: false })}>
                      <Edit3 size={14} /> Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <div className="modal-card" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ fontWeight: 700 }}>{editing.isNew ? 'Create User Account' : 'Edit User Account'}</div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editing.isNew) addUser(editing);
                else updateUser(editing.id, editing);
                setEditing(null);
              }}
            >
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label className="field-label">Full Name *</label>
                  <input type="text" className="input" required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </div>
                <div>
                  <label className="field-label">Email *</label>
                  <input type="email" className="input" required value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
                </div>
                <div>
                  <label className="field-label">Password *</label>
                  <input type="text" className="input" required value={editing.password} onChange={(e) => setEditing({ ...editing, password: e.target.value })} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label className="field-label">Role</label>
                    <select className="select" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })}>
                      <option value="Super Admin">Super Admin</option>
                      <option value="Chapter Staff">Chapter Staff</option>
                      <option value="Viewer">Viewer</option>
                    </select>
                  </div>
                  <div>
                    <label className="field-label">Status</label>
                    <select className="select" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="field-label">Assigned Municipality</label>
                  <select className="select" value={editing.municipality} onChange={(e) => setEditing({ ...editing, municipality: e.target.value })}>
                    {geoIndex.municipalities.map((m) => (
                      <option key={m.psgc} value={m.name}>{m.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
