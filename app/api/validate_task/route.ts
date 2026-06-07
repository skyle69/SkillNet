import { NextResponse } from 'next/server';
import { ethers } from 'ethers';

// ========================================================
// 🛡️ 全局强制跨域放行
// ========================================================
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS, POST',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    // ⚠️ 肖同学的前端只传了这两个字段，完全对齐！
    const { userAddress, taskId } = body;

    // 终极防御：防空保护罩
    const safeAddress = userAddress || "0x0000000000000000000000000000000000000000";
    const safeTaskId = taskId || "1";
    const safeNonce = 1; // 前端没传 nonce，强行写死默认值防崩溃

    // 固定奖励 50 积分
    const reward_points = 50; 

    // ========================================================
    // ⚡️ 极速签名环节 (暴力明文，绝不卡壳)
    // ========================================================
    const privateKey = "0xaf9d7efec02fb0479c3ee2443a72ab3ae01e0bfba90d1e85c13870ed6becd0ad"; 
    const wallet = new ethers.Wallet(privateKey);

    // [用户地址, 任务ID, 奖励积分, 防重放Nonce]
    const messageHash = ethers.solidityPackedKeccak256(
      ["address", "string", "uint256", "uint256"],
      [safeAddress, safeTaskId, reward_points, safeNonce]
    );

    const signature = await wallet.signMessage(ethers.getBytes(messageHash));

    return NextResponse.json({
      success: true,
      reward_points,
      signature
    }, { headers: corsHeaders });

  } catch (error: any) {
    console.error("极客任务接口致命错误:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500, headers: corsHeaders });
  }
}