
import React, { useState } from 'react';
import { Plan, Submission } from '../types';
import { DEPARTMENTS } from '../constants';
import { Calendar, MapPin, Users, Send, AlertCircle, TrendingUp, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface VotingPageProps {
  plans: Plan[];
  onSubmit: (submission: Submission) => void;
  submissions: Submission[];
}

const VotingPage: React.FC<VotingPageProps> = ({ plans, onSubmit, submissions }) => {
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    department: DEPARTMENTS[0],
    employeeId: '',
    email: '',
    phone: ''
  });
  const [error, setError] = useState<string | null>(null);

  const chartData = plans.map(p => ({ name: p.title, votes: p.voteCount }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedPlanId) {
      setError('请选择一个投票方案。');
      return;
    }

    const isDuplicate = submissions.some(s => s.employeeId === formData.employeeId || s.email === formData.email);
    if (isDuplicate) {
      setError('您已经提交过投票。每个工号/邮箱只能投票一次。');
      return;
    }

    const newSubmission: Submission = {
      ...formData,
      id: Math.random().toString(36).substr(2, 9),
      votedPlanId: selectedPlanId,
      timestamp: new Date().toISOString()
    };

    onSubmit(newSubmission);
  };

  return (
    <div className="animate-in fade-in duration-700">
      <div className="relative h-[400px] flex items-center justify-center overflow-hidden bg-indigo-900">
        <img 
          src="https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&q=80&w=2000" 
          className="absolute inset-0 w-full h-full object-cover opacity-50"
          alt="年会横幅"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-indigo-900 via-indigo-900/40 to-transparent"></div>
        <div className="relative z-10 text-center px-4">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-4 tracking-tight">
            2026年微光医疗盛会策划投票
          </h1>
          <p className="text-xl text-indigo-100 max-w-2xl mx-auto">
            您的声音对我们至关重要！请协助我们为即将到来的年度庆典选择完美的主题和氛围。
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12 -mt-16 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-2xl shadow-xl flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
              <Calendar size={24} />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">活动日期</p>
              <p className="font-semibold">2026年12月18日</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-xl flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
              <MapPin size={24} />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">活动地点</p>
              <p className="font-semibold">微光医疗园区广场 / 滨海宴会厅</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-xl flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
              <Users size={24} />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">预计人数</p>
              <p className="font-semibold">1200+ 员工</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 mb-12">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="text-indigo-600" />
            <h2 className="text-2xl font-bold">当前投票分布实时情况</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={120} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <Tooltip cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="votes" radius={[0, 4, 4, 0]} barSize={32}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b'][index % 4]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <h2 className="text-3xl font-bold text-center mb-8">选择您心仪的主题方案</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-16">
          {plans.map((plan) => (
            <div 
              key={plan.id}
              onClick={() => setSelectedPlanId(plan.id)}
              className={`group cursor-pointer rounded-3xl overflow-hidden border-2 transition-all duration-300 transform hover:-translate-y-1 ${
                selectedPlanId === plan.id ? 'border-indigo-600 ring-4 ring-indigo-50 shadow-2xl' : 'border-white shadow-lg hover:shadow-xl'
              }`}
            >
              <div className="relative h-56">
                <img src={plan.image} alt={plan.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className={`absolute inset-0 bg-indigo-600/20 transition-opacity ${selectedPlanId === plan.id ? 'opacity-100' : 'opacity-0'}`}></div>
              </div>
              <div className="p-6 bg-white">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold">{plan.title}</h3>
                  {selectedPlanId === plan.id && <CheckCircle className="text-indigo-600" size={24} />}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">{plan.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-indigo-600 p-8 text-white">
            <h2 className="text-2xl font-bold">报名信息登记表</h2>
            <p className="text-indigo-100 opacity-80 mt-1">请填写以下信息以完成您的投票和活动报名。</p>
          </div>
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">真实姓名</label>
                <input 
                  required
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="请输入姓名"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">所属部门</label>
                <select 
                  value={formData.department}
                  onChange={e => setFormData({...formData, department: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-white"
                >
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">员工工号</label>
                <input 
                  required
                  type="text" 
                  value={formData.employeeId}
                  onChange={e => setFormData({...formData, employeeId: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="例如：E12345"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">手机号码</label>
                <input 
                  required
                  type="tel" 
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="请输入11位手机号"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">公司邮箱</label>
              <input 
                required
                type="email" 
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="name@company.com"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-xl text-sm border border-red-100">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <button 
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <Send size={20} />
              提交投票并报名
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VotingPage;
