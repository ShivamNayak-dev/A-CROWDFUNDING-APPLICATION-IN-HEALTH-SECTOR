import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { BarChart3, Users, FileText, AlertTriangle, CheckCircle, XCircle, Ban, UserCheck, TrendingUp, DollarSign } from 'lucide-react';

interface Campaign {
  id: number;
  title: string;
  patientName: string;
  targetAmount: number;
  currentAmount: number;
  status: string;
  createdAt: string;
  city: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface Stats {
  totalCampaigns: number;
  totalUsers: number;
  totalDonations: number;
  totalRaised: number;
}

const AdminPanel: React.FC = () => {
  const { user, isAuthenticated, token } = useAuth();
  const [activeSection, setActiveSection] = useState<'dashboard' | 'campaigns' | 'users' | 'reports'>('dashboard');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  // Fix: use uppercase ADMIN
  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return <Navigate to="/admin-login" replace />;
  }

  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [campaignsRes, usersRes, statsRes] = await Promise.all([
          fetch('http://localhost:8080/api/admin/campaign/all', { headers: authHeaders }),
          fetch('http://localhost:8080/api/admin/users', { headers: authHeaders }),
          fetch('http://localhost:8080/api/admin/stats', { headers: authHeaders }),
        ]);

        const campaignsData = await campaignsRes.json();
        const usersData = await usersRes.json();
        const statsData = await statsRes.json();

        setCampaigns(campaignsData);
        setUsers(usersData);
        setStats(statsData);
      } catch (error) {
        console.error('Failed to fetch admin data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const handleApproveCampaign = async (id: number) => {
    try {
      const response = await fetch(`http://localhost:8080/api/admin/campaign/approve/${id}`, {
        method: 'PUT',
        headers: authHeaders,
      });
      if (response.ok) {
        setCampaigns(prev => prev.map(c => c.id === id ? { ...c, status: 'APPROVED' } : c));
        // Refresh stats
        const statsRes = await fetch('http://localhost:8080/api/admin/stats', { headers: authHeaders });
        setStats(await statsRes.json());
      }
    } catch (err) {
      console.error('Failed to approve campaign');
    }
  };

  const handleRejectCampaign = async (id: number) => {
    try {
      const response = await fetch(`http://localhost:8080/api/admin/campaign/reject/${id}`, {
        method: 'PUT',
        headers: authHeaders,
      });
      if (response.ok) {
        setCampaigns(prev => prev.map(c => c.id === id ? { ...c, status: 'REJECTED' } : c));
      }
    } catch (err) {
      console.error('Failed to reject campaign');
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);

  const sidebarItems = [
    { key: 'dashboard', label: 'Dashboard Overview', icon: BarChart3 },
    { key: 'campaigns', label: 'Manage Campaigns', icon: FileText },
    { key: 'users', label: 'Manage Users', icon: Users },
    { key: 'reports', label: 'Reports', icon: AlertTriangle },
  ] as const;

  const renderDashboard = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#333]">Dashboard Overview</h2>
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0077B6] mx-auto"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 border rounded-lg shadow-sm flex justify-between">
            <div>
              <p className="text-sm text-[#666]">Total Campaigns</p>
              <p className="text-3xl font-bold">{stats?.totalCampaigns ?? 0}</p>
            </div>
            <FileText className="h-10 w-10 text-[#0077B6]" />
          </div>
          <div className="bg-white p-6 border rounded-lg shadow-sm flex justify-between">
            <div>
              <p className="text-sm text-[#666]">Total Users</p>
              <p className="text-3xl font-bold">{stats?.totalUsers ?? 0}</p>
            </div>
            <Users className="h-10 w-10 text-[#00BFA5]" />
          </div>
          <div className="bg-white p-6 border rounded-lg shadow-sm flex justify-between">
            <div>
              <p className="text-sm text-[#666]">Total Donations</p>
              <p className="text-3xl font-bold">{stats?.totalDonations ?? 0}</p>
            </div>
            <TrendingUp className="h-10 w-10 text-green-600" />
          </div>
          <div className="bg-white p-6 border rounded-lg shadow-sm flex justify-between">
            <div>
              <p className="text-sm text-[#666]">Total Raised</p>
              <p className="text-xl font-bold">{formatCurrency(stats?.totalRaised ?? 0)}</p>
            </div>
            <DollarSign className="h-10 w-10 text-[#0077B6]" />
          </div>
        </div>
      )}

      {/* Pending campaigns quick view */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-[#333] mb-4">Pending Approvals</h3>
        {campaigns.filter(c => c.status === 'PENDING').length === 0 ? (
          <p className="text-[#666] italic">No pending campaigns.</p>
        ) : (
          <div className="space-y-3">
            {campaigns.filter(c => c.status === 'PENDING').map(c => (
              <div key={c.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div>
                  <p className="font-medium text-[#333]">{c.title || c.patientName}</p>
                  <p className="text-sm text-[#666]">{c.city} • {formatCurrency(c.targetAmount)}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleApproveCampaign(c.id)} className="flex items-center px-3 py-1 bg-green-100 text-green-700 rounded text-sm">
                    <CheckCircle className="h-4 w-4 mr-1" /> Approve
                  </button>
                  <button onClick={() => handleRejectCampaign(c.id)} className="flex items-center px-3 py-1 bg-red-100 text-red-700 rounded text-sm">
                    <XCircle className="h-4 w-4 mr-1" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderCampaigns = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#333]">Manage Campaigns</h2>
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#666] uppercase">Campaign</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#666] uppercase">Target</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#666] uppercase">Raised</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#666] uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#666] uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {campaigns.map((c) => (
              <tr key={c.id}>
                <td className="px-6 py-4">
                  <div className="font-medium text-[#333]">{c.title || c.patientName}</div>
                  <div className="text-sm text-[#666]">{c.city}</div>
                </td>
                <td className="px-6 py-4">{formatCurrency(c.targetAmount)}</td>
                <td className="px-6 py-4">{formatCurrency(c.currentAmount)}</td>
                <td className="px-6 py-4">
                  {c.status === 'PENDING' && <span className="text-yellow-600 font-medium">Pending</span>}
                  {c.status === 'APPROVED' && <span className="text-green-600 font-medium">Approved</span>}
                  {c.status === 'REJECTED' && <span className="text-red-600 font-medium">Rejected</span>}
                </td>
                <td className="px-6 py-4 flex gap-2">
                  {c.status === 'PENDING' && (
                    <>
                      <button onClick={() => handleApproveCampaign(c.id)} className="flex items-center px-3 py-1 bg-green-100 text-green-700 rounded text-sm">
                        <CheckCircle className="h-4 w-4 mr-1" /> Approve
                      </button>
                      <button onClick={() => handleRejectCampaign(c.id)} className="flex items-center px-3 py-1 bg-red-100 text-red-700 rounded text-sm">
                        <XCircle className="h-4 w-4 mr-1" /> Reject
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#333]">Manage Users</h2>
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#666] uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#666] uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#666] uppercase">Role</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#666] uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-6 py-4 font-medium text-[#333]">{u.name}</td>
                <td className="px-6 py-4 text-sm text-[#666]">{u.email}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                    u.role === 'PATIENT' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {u.role !== 'ADMIN' && (
                    <button className="flex items-center px-3 py-1 bg-red-100 text-red-700 rounded text-sm">
                      <Ban className="h-4 w-4 mr-1" /> Block
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderReports = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#333]">Reports</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 border rounded-lg shadow-sm">
          <h3 className="font-semibold text-[#333] mb-2">Approved Campaigns</h3>
          <p className="text-3xl font-bold text-green-600">
            {campaigns.filter(c => c.status === 'APPROVED').length}
          </p>
        </div>
        <div className="bg-white p-6 border rounded-lg shadow-sm">
          <h3 className="font-semibold text-[#333] mb-2">Pending Campaigns</h3>
          <p className="text-3xl font-bold text-yellow-600">
            {campaigns.filter(c => c.status === 'PENDING').length}
          </p>
        </div>
        <div className="bg-white p-6 border rounded-lg shadow-sm">
          <h3 className="font-semibold text-[#333] mb-2">Rejected Campaigns</h3>
          <p className="text-3xl font-bold text-red-600">
            {campaigns.filter(c => c.status === 'REJECTED').length}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      <div className="w-64 bg-white border-r shadow-sm">
        <div className="p-6 text-xl font-bold text-[#0077B6]">Admin Panel</div>
        <nav className="space-y-1">
          {sidebarItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveSection(key)}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium hover:bg-gray-100 ${
                activeSection === key ? 'bg-gray-100 text-[#0077B6]' : 'text-[#333]'
              }`}
            >
              <Icon className="h-5 w-5 mr-2" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      <main className="flex-1 p-8 overflow-y-auto">
        {activeSection === 'dashboard' && renderDashboard()}
        {activeSection === 'campaigns' && renderCampaigns()}
        {activeSection === 'users' && renderUsers()}
        {activeSection === 'reports' && renderReports()}
      </main>
    </div>
  );
};

export default AdminPanel;