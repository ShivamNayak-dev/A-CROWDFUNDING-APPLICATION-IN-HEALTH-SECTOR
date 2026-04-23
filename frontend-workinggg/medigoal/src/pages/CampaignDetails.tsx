import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Calendar, Share2, FileText, MessageCircle, TrendingUp, Heart } from 'lucide-react';
import { type Campaign } from '../components/CampaignCard';

const CampaignDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('about');
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCampaign = async () => {
      try {
        const response = await fetch(`http://localhost:8080/api/campaign/${id}`);
        if (!response.ok) throw new Error('Campaign not found');
        const data = await response.json();
        setCampaign(data);
      } catch (error) {
        console.error('Failed to fetch campaign:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaign();
  }, [id]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0077B6] mx-auto mb-4"></div>
          <p className="text-[#666666]">Loading campaign...</p>
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#333333] mb-4">Campaign Not Found</h2>
          <Link to="/browse" className="text-[#0077B6] hover:underline">Browse other fundraisers</Link>
        </div>
      </div>
    );
  }

  const progressPercentage = Math.min((campaign.currentAmount / campaign.targetAmount) * 100, 100);
  const remainingAmount = Math.max(campaign.targetAmount - campaign.currentAmount, 0);
  const defaultImage = 'https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg';

  const tabs = [
    { key: 'about', label: 'About', icon: FileText },
    { key: 'updates', label: 'Updates', icon: TrendingUp },
    { key: 'comments', label: 'Comments', icon: MessageCircle },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-6">
              <img
                src={campaign.imageUrl || defaultImage}
                alt={campaign.patientName}
                className="w-full h-64 object-cover"
                onError={(e) => { (e.target as HTMLImageElement).src = defaultImage; }}
              />
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-[#333333] mb-2">
                      {campaign.title || campaign.medicalCondition}
                    </h1>
                    <div className="flex items-center text-[#666666] text-sm mb-2">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span>{campaign.city}</span>
                      <span className="mx-2">•</span>
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>Created {new Date(campaign.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-lg text-[#333333]">
                      <strong>{campaign.patientName}</strong>, Age {campaign.age}
                    </p>
                    <p className="text-[#666666]">{campaign.medicalCondition}</p>
                  </div>
                  <button className="flex items-center space-x-2 px-4 py-2 text-[#0077B6] border border-[#0077B6] rounded-lg hover:bg-[#0077B6] hover:text-white transition-colors duration-200">
                    <Share2 className="h-4 w-4" />
                    <span>Share</span>
                  </button>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-2xl font-bold text-[#28A745]">{formatCurrency(campaign.currentAmount)}</span>
                    <span className="text-[#666666]">raised of {formatCurrency(campaign.targetAmount)} goal</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4 mb-3">
                    <div
                      className="progress-bar-fill h-4 rounded-full"
                      style={{ width: `${progressPercentage}%` }}
                    ></div>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-lg font-bold text-[#333333]">{formatCurrency(remainingAmount)}</p>
                      <p className="text-sm text-[#666666]">Still needed</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-[#333333]">{progressPercentage.toFixed(1)}%</p>
                      <p className="text-sm text-[#666666]">Funded</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-[#333333]">{campaign.category || 'General'}</p>
                      <p className="text-sm text-[#666666]">Category</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`py-4 px-2 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                          activeTab === tab.key
                            ? 'border-[#0077B6] text-[#0077B6]'
                            : 'border-transparent text-[#666666] hover:text-[#333333]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="p-6">
                {activeTab === 'about' && (
                  <div>
                    <h3 className="text-xl font-semibold text-[#333333] mb-4">Patient Story</h3>
                    <p className="text-[#666666] leading-relaxed text-lg">{campaign.story}</p>
                    <div className="mt-6 grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-[#666666]">Contact Email</p>
                        <p className="font-medium text-[#333333]">{(campaign as any).contactEmail || 'N/A'}</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-[#666666]">Contact Phone</p>
                        <p className="font-medium text-[#333333]">{(campaign as any).contactPhone || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'updates' && (
                  <div>
                    <h3 className="text-xl font-semibold text-[#333333] mb-4">Updates</h3>
                    <p className="text-[#666666] italic">No updates yet. Check back soon.</p>
                  </div>
                )}

                {activeTab === 'comments' && (
                  <div>
                    <h3 className="text-xl font-semibold text-[#333333] mb-4">Comments & Support</h3>
                    <div className="space-y-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="w-8 h-8 bg-[#0077B6] rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-semibold">A</span>
                          </div>
                          <div>
                            <p className="font-medium text-[#333333]">Anonymous Donor</p>
                            <p className="text-sm text-[#666666]">2 days ago</p>
                          </div>
                        </div>
                        <p className="text-[#666666]">Praying for a speedy recovery. Stay strong! 🙏</p>
                      </div>
                    </div>
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-[#666666] mb-3">Add your support message</p>
                      <textarea
                        rows={3}
                        placeholder="Write a message of support..."
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0077B6]"
                      />
                      <button className="mt-3 px-4 py-2 bg-[#0077B6] text-white rounded-lg hover:bg-[#005a8a] transition-colors duration-200">
                        Post Comment
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <Link
                  to={`/donate/${campaign.id}`}
                  className="w-full block text-center px-6 py-4 bg-[#00BFA5] text-white rounded-lg font-semibold text-lg hover:bg-[#00a693] transition-colors duration-200 mb-4"
                >
                  Contribute Now
                </Link>
                <p className="text-sm text-[#666666] text-center">
                  Your contribution is secure and helps save lives
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-[#333333] mb-4 flex items-center">
                  <Heart className="h-5 w-5 text-[#0077B6] mr-2" />
                  Campaign Info
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#666666]">Patient</span>
                    <span className="font-medium text-[#333333]">{campaign.patientName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666666]">Age</span>
                    <span className="font-medium text-[#333333]">{campaign.age} years</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666666]">Condition</span>
                    <span className="font-medium text-[#333333]">{campaign.medicalCondition}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666666]">Location</span>
                    <span className="font-medium text-[#333333]">{campaign.city}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-[#333333] mb-4">Trust & Safety</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-[#666666]">Medical documents verified</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-[#666666]">Identity verified</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-[#666666]">Secure payments</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetails;