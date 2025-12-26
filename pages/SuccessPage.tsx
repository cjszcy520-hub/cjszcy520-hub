
import React from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { CheckCircle, Download, Home, Share2 } from 'lucide-react';
import { Submission } from '../types';

const SuccessPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const submission = location.state?.submission as Submission;

  if (!submission) return <Navigate to="/" />;

  const qrData = JSON.stringify({
    id: submission.id,
    name: submission.name,
    voted: submission.votedPlanId
  });
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}`;

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center animate-in zoom-in duration-500">
      <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-600 mx-auto mb-8">
        <CheckCircle size={48} />
      </div>
      
      <h1 className="text-4xl font-extrabold text-slate-900 mb-4">报名成功！</h1>
      <p className="text-slate-600 text-lg mb-12">
        感谢您，<span className="font-bold text-indigo-600">{submission.name}</span>。您的投票已成功记录，您在2026年微光医疗年会中的席位也已确认。
      </p>

      <div className="bg-white p-8 rounded-3xl shadow-2xl border border-slate-100 inline-block mb-12">
        <p className="text-xs text-slate-400 uppercase font-bold mb-4 tracking-widest">您的专属入场凭证</p>
        <img src={qrUrl} alt="确认二维码" className="w-64 h-64 mx-auto mb-4 bg-slate-50 p-4 rounded-2xl" />
        <p className="text-sm font-mono text-slate-500 bg-slate-50 py-2 px-4 rounded-lg inline-block">
          识别码: {submission.id.toUpperCase()}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => window.print()}
          className="flex items-center justify-center gap-2 bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-colors"
        >
          <Download size={20} />
          保存为PDF
        </button>
        <button 
          onClick={() => navigate('/')}
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-700 transition-colors"
        >
          <Home size={20} />
          返回首页
        </button>
      </div>

      <p className="mt-8 text-slate-500 text-sm">
        请在活动现场签到处出示此二维码。
      </p>
    </div>
  );
};

export default SuccessPage;
