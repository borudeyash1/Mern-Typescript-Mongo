import React, { useEffect, useState } from 'react';

export default function App() {
  const [dbOk, setDbOk] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authErr, setAuthErr] = useState('');

  const [employees, setEmployees] = useState<any[]>([]);
  const [empName, setEmpName] = useState('');
  const [empRole, setEmpRole] = useState('');
  const [empDept, setEmpDept] = useState('Engineering');
  const [empSalary, setEmpSalary] = useState('');

  useEffect(() => {
    fetch('api/health').then((r) => r.json()).then((d) => setDbOk(Boolean(d.connected))).catch(() => {});
  }, []);

  const loadEmployees = async () => {
    const res = await fetch('api/employees');
    const d = await res.json();
    setEmployees(d.data || []);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr('');
    const res = await fetch(`api/auth/${isRegister ? 'register' : 'login'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const d = await res.json();
    if (!d.success) { setAuthErr(d.error || 'Auth failed'); return; }
    setUser(d.user);
    loadEmployees();
  };

  const addEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('api/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: empName, role: empRole, department: empDept, salary: empSalary }),
    });
    setEmpName(''); setEmpRole(''); setEmpSalary('');
    loadEmployees();
  };

  const delEmployee = async (id: string) => {
    await fetch(`api/employees/${id}`, { method: 'DELETE' });
    loadEmployees();
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 900, margin: '32px auto', padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ margin: 0 }}>Employee & User Portal (React + TS + MongoDB)</h2>
        <div>
          <span style={{ padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600, background: dbOk ? '#dcfce7' : '#fee2e2', color: dbOk ? '#166534' : '#991b1b' }}>
            {dbOk ? 'MongoDB Connected' : 'MongoDB Disconnected'}
          </span>
          {user && <button onClick={() => setUser(null)} style={{ marginLeft: 8, padding: '6px 12px' }}>Logout</button>}
        </div>
      </div>

      {!user ? (
        <form onSubmit={handleAuth} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
          <h3 style={{ marginTop: 0 }}>{isRegister ? 'Register' : 'Login'}</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {isRegister && <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" required style={{ padding: 8 }} />}
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required style={{ padding: 8 }} />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (6+ chars)" minLength={6} required style={{ padding: 8 }} />
            <button type="submit" style={{ padding: '8px 16px' }}>{isRegister ? 'Register' : 'Login'}</button>
            <button type="button" onClick={() => { setIsRegister(!isRegister); setAuthErr(''); }} style={{ padding: '8px 12px' }}>
              {isRegister ? 'Switch to Login' : 'Switch to Register'}
            </button>
          </div>
          {authErr && <p style={{ color: '#dc2626', fontSize: 13 }}>{authErr}</p>}
        </form>
      ) : (
        <>
          <form onSubmit={addEmployee} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, marginBottom: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="Employee Name" required style={{ padding: 8 }} />
            <input value={empRole} onChange={(e) => setEmpRole(e.target.value)} placeholder="Role" required style={{ padding: 8 }} />
            <input value={empDept} onChange={(e) => setEmpDept(e.target.value)} placeholder="Department" style={{ padding: 8 }} />
            <input type="number" value={empSalary} onChange={(e) => setEmpSalary(e.target.value)} placeholder="Salary" style={{ padding: 8 }} />
            <button type="submit" style={{ padding: '8px 16px' }}>Add Employee</button>
          </form>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><th align="left">Name</th><th align="left">Role</th><th align="left">Department</th><th align="left">Salary</th><th align="left">Action</th></tr></thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id} style={{ borderTop: '1px solid #e2e8f0' }}>
                  <td style={{ padding: 8 }}>{emp.name}</td>
                  <td style={{ padding: 8 }}>{emp.role}</td>
                  <td style={{ padding: 8 }}>{emp.department}</td>
                  <td style={{ padding: 8 }}>{emp.salary}</td>
                  <td style={{ padding: 8 }}><button onClick={() => delEmployee(emp._id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
