
import React, { useMemo, useState } from 'react';
import { Submission, Plan } from '../types';
import { DEPARTMENTS } from '../constants';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { 
  Download, Trash2, Filter, Search, ChevronRight, ChevronLeft,
  Users, Vote, Building, Calendar as CalendarIcon, FileText, Image as ImageIcon
} from 'lucide-react';

interface AdminDashboardProps {
  submissions: Submission[];
  plans: Plan[];
  onClearData: () => void;
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

const AdminDashboard: React.FC<AdminDashboardProps> = ({ submissions, plans, onClearData }) => {
  const [filterDept, setFilterDept] = useState('All');
  const [filterPlan, setFilterPlan] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const stats = useMemo(() => {
    const votesPerPlan = plans.map(p => ({
      name: p.title,
      value: submissions.filter(s => s.votedPlanId === p.id).length,
      percentage: submissions.length ? ((submissions.filter(s => s.votedPlanId === p.id).length / submissions.length) * 100).toFixed(1) : 0
    }));

    const deptData = DEPARTMENTS.map(d => ({
      name: d,
      value: submissions.filter(s => s.department === d).length
    })).filter(d => d.value > 0);

    const trendMap: Record<string, number> = {};
    submissions.forEach(s => {
      const date = new Date(s.timestamp).toLocaleDateString();
      trendMap[date] = (trendMap[date] || 0) + 1;
    });
    const dailyTrend = Object.entries(trendMap).map(([date, count]) => ({ date, count }));

    const leadingPlan = votesPerPlan.length > 0 ? votesPerPlan.reduce((a, b) => a.value > b.value ? a : b).name : '无';

    return { totalParticipants: submissions.length, votesPerPlan, deptData, dailyTrend, leadingPlan };
  }, [submissions, plans]);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter(s => {
      const matchesDept = filterDept === 'All' || s.department === filterDept;
      const matchesPlan = filterPlan === 'All' || s.votedPlanId === filterPlan;
      const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           s.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesDept && matchesPlan && matchesSearch;
    });
  }, [submissions, filterDept, filterPlan, searchTerm]);

  const exportToCSV = () => {
    const headers = ['ID', '姓名', '部门', '工号', '邮箱', '电话', '投票方案', '时间戳'];
    const rows = filteredSubmissions.map(s => [
      s.id, s.name, s.department, s.employeeId, s.email, s.phone, 
      plans.find(p => p.id === s.votedPlanId)?.title || '未知', 
      s.timestamp
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," + 
      "\ufeff" + [headers, ...rows].map(r => r.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `微光医疗年会报名数据_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">数据统计面板</h1>
          <p className="text-slate-500">2026年微光医疗年会策划方案投票实时数据监控。</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <FileText size={18} />
            导出Excel (CSV)
          </button>
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors shadow-sm"
          >
            <Download size={18} />
            导出统计报表 (PDF)
          </button>
          <button 
            onClick={onClearData}
            className="flex items-center gap-2 px-4 py-2 border border-red-200 text-red-600 rounded-xl hover:bg-red-50 transition-colors"
          >
            <Trash2 size={18} />
            清空所有数据
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: '参与总人数', value: stats.totalParticipants, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: '领先方案', value: stats.leadingPlan, icon: Vote, color: 'text-pink-600', bg: 'bg-pink-50' },
          { label: '活跃部门', value: stats.deptData.length, icon: Building, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: '距离投票截止', value: '15天', icon: CalendarIcon, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className={`w-12 h-12 ${item.bg} ${item.color} rounded-2xl flex items-center justify-center mb-4`}>
              <item.icon size={24} />
            </div>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{item.label}</p>
            <p className="text-2xl font-bold text-slate-900 truncate">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold mb-6">方案投票结果分布</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.votesPerPlan}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="value" name="票数" radius={[6, 6, 0, 0]} barSize={40}>
                  {stats.votesPerPlan.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 space-y-3">
            {stats.votesPerPlan.map((p, i) => (
              <div key={p.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                  <span className="font-medium">{p.name}</span>
                </div>
                <div className="flex gap-4">
                  <span className="text-slate-500">{p.value} 票</span>
                  <span className="font-bold">{p.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold mb-6">各部门参与比例</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.deptData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  nameKey="name"
                >
                  {stats.deptData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h3 className="text-xl font-bold">报名记录详细表</h3>
          <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
            <div className="relative flex-grow md:flex-grow-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="搜索姓名或工号..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-64"
              />
            </div>
            <select 
              value={filterDept}
              onChange={e => setFilterDept(e.target.value)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            >
              <option value="All">所有部门</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-8 py-4">姓名</th>
                <th className="px-8 py-4">部门</th>
                <th className="px-8 py-4">工号</th>
                <th className="px-8 py-4">联系方式</th>
                <th className="px-8 py-4">投票方案</th>
                <th className="px-8 py-4">提交时间</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSubmissions.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-5 font-bold text-slate-900">{s.name}</td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold">{s.department}</span>
                  </td>
                  <td className="px-8 py-5 text-slate-500 font-mono text-sm">{s.employeeId}</td>
                  <td className="px-8 py-5 text-sm">
                    <div className="text-slate-900">{s.email}</div>
                    <div className="text-slate-400 text-xs">{s.phone}</div>
                  </td>
                  <td className="px-8 py-5 font-medium text-indigo-600">
                    {plans.find(p => p.id === s.votedPlanId)?.title}
                  </td>
                  <td className="px-8 py-5 text-slate-400 text-xs">
                    {new Date(s.timestamp).toLocaleString('zh-CN')}
                  </td>
                </tr>
              ))}
              {filteredSubmissions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center text-slate-400">
                    未找到匹配的记录。
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-sm text-slate-500">
          <span>当前显示 {filteredSubmissions.length} 条记录（总计 {submissions.length} 条）</span>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-white rounded-lg transition-colors disabled:opacity-30" disabled><ChevronLeft size={18} /></button>
            <button className="p-2 hover:bg-white rounded-lg transition-colors disabled:opacity-30" disabled><ChevronRight size={18} /></button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
