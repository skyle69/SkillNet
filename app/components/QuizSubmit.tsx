'use client';

import { useState } from 'react';

export default function QuizSubmit() {
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [aiFeedback, setAiFeedback] = useState('');
  const [voucherData, setVoucherData] = useState<any>(null);

  const submitQuizAndMint = async () => {
    setLoading(true);
    setStatusText('1. 正在将行为轨迹提交至 AI 验证节点...');
    setAiFeedback('');
    setVoucherData(null);

    try {
      // 模拟用户在网页上答题留下的痕迹
      const payload = {
        userAddress: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", 
        courseId: "course_web3_101",
        userAnswers: ["A", "C", "D"], 
        timeSpent: 45 
      };

      const res = await fetch('/api/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const result = await res.json();

      if (!result.success) {
        setStatusText(`❌ 验证失败: ${result.message}`);
        setLoading(false);
        return;
      }

      setStatusText('2. ✅ AI 验证通过！已成功签发链上权威凭证！');
      setAiFeedback(result.data.aiMessage);
      setVoucherData(result.data.voucher);

    } catch (error) {
      setStatusText('❌ 节点连接异常');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 border border-gray-700 rounded-xl bg-gray-900 text-white w-full max-w-lg shadow-2xl">
      <h2 className="text-2xl font-bold mb-6 text-blue-400">SkillNet 终极测试</h2>
      
      <button 
        onClick={submitQuizAndMint}
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 font-bold py-4 px-4 rounded-lg transition-all"
      >
        {loading ? 'AI 节点处理中...' : '提交答卷并获取 SBT 凭证'}
      </button>

      {statusText && <p className="mt-6 font-mono text-sm text-green-400">{statusText}</p>}
      
      {aiFeedback && (
        <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-700 text-sm">
           <span className="text-purple-400 font-bold">🤖 AI 验证官：</span> {aiFeedback}
        </div>
      )}

      {voucherData && (
        <div className="mt-4 p-4 bg-black rounded-lg border border-gray-800 overflow-x-auto">
          <p className="text-xs text-gray-400 mb-2">👇 准备发送给智能合约的数据：</p>
          <pre className="text-xs text-green-500 font-mono">
            {JSON.stringify(voucherData, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}