
import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, LogIn, LogOut, CheckCircle, BarChart2, Home, UserCheck } from 'lucide-react';
import VotingPage from './pages/VotingPage';
import AdminDashboard from './pages/AdminDashboard';
import SuccessPage from './pages/SuccessPage';
import AdminLogin from './pages/AdminLogin';
import { Submission, Plan } from './types';
import { VOTING_PLANS } from './constants';

const App: React.FC = () => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [plans, setPlans] = useState<Plan[]>(VOTING_PLANS);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const savedSubmissions = localStorage.getItem('meeting_submissions');
    const savedPlans = localStorage.getItem('meeting_plans');
    const savedAdmin = sessionStorage.getItem('admin_session');

    if (savedSubmissions) setSubmissions(JSON.parse(savedSubmissions));
    if (savedPlans) setPlans(JSON.parse(savedPlans));
    if (savedAdmin) setIsAdmin(true);

    if (!savedSubmissions || JSON.parse(savedSubmissions).length === 0) {
      const mockSubmissions: Submission[] = [
        { id: '1', name: '王小明', department: '工程技术部', employeeId: 'E001', email: 'xiaoming.wang@company.com', phone: '13800138001', votedPlanId: 'plan_1', timestamp: '2026-01-10T10:00:00Z' },
        { id: '2', name: '张美玲', department: '市场营销部', employeeId: 'E002', email: 'meiling.zhang@company.com', phone: '13900139002', votedPlanId: 'plan_2', timestamp: '2026-01-10T12:00:00Z' },
        { id: '3', name: '李强', department: '工程技术部', employeeId: 'E003', email: 'qiang.li@company.com', phone: '13700137003', votedPlanId: 'plan_1', timestamp: '2026-01-11T09:00:00Z' },
      ];
      setSubmissions(mockSubmissions);
      localStorage.setItem('meeting_submissions', JSON.stringify(mockSubmissions));
      
      const updatedPlans = [...VOTING_PLANS];
      updatedPlans[0].voteCount = 2;
      updatedPlans[1].voteCount = 1;
      setPlans(updatedPlans);
      localStorage.setItem('meeting_plans', JSON.stringify(updatedPlans));
    }
  }, []);

  const handleVoteSubmit = (submission: Submission) => {
    const updatedSubmissions = [...submissions, submission];
    setSubmissions(updatedSubmissions);
    localStorage.setItem('meeting_submissions', JSON.stringify(updatedSubmissions));

    const updatedPlans = plans.map(p => 
      p.id === submission.votedPlanId ? { ...p, voteCount: p.voteCount + 1 } : p
    );
    setPlans(updatedPlans);
    localStorage.setItem('meeting_plans', JSON.stringify(updatedPlans));
    
    navigate('/success', { state: { submission } });
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('admin_session');
    navigate('/');
  };

  const clearData = () => {
    if (window.confirm('您确定要清除所有数据吗？此操作无法撤销。')) {
      setSubmissions([]);
      setPlans(VOTING_PLANS);
      localStorage.removeItem('meeting_submissions');
      localStorage.removeItem('meeting_plans');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <nav className="sticky top-0 z-50 glass-morphism shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">26</div>
              <span className="font-bold text-xl tracking-tight hidden sm:block">2026年微光医疗年会活动投票</span>
            </div>
            
            <div className="flex items-center gap-4">
              {isAdmin ? (
                <>
                  <button 
                    onClick={() => navigate('/admin')} 
                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.pathname === '/admin' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600 hover:text-indigo-600'}`}
                  >
                    <BarChart2 size={18} />
                    管理面板
                  </button>
                  <button 
                    onClick={handleAdminLogout}
                    className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={18} />
                    退出登录
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => navigate('/login')}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  <LogIn size={18} />
                  管理员
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<VotingPage plans={plans} onSubmit={handleVoteSubmit} submissions={submissions} />} />
          <Route path="/success" element={<SuccessPage />} />
          <Route path="/login" element={<AdminLogin onLogin={() => { setIsAdmin(true); navigate('/admin'); }} />} />
          <Route 
            path="/admin" 
            element={
              isAdmin ? (
                <AdminDashboard submissions={submissions} plans={plans} onClearData={clearData} />
              ) : (
                <AdminLogin onLogin={() => { setIsAdmin(true); navigate('/admin'); }} />
              )
            } 
          />
        </Routes>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm">© 2026 微光医疗活动筹备委员会。保留所有权利。</p>
          <p className="text-xs mt-2 text-slate-500">仅供公司内部使用。</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
