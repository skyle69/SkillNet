import { NextResponse } from 'next/server';
import { ethers } from 'ethers';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userAddress, courseId, nonce, difficulty } = body;

    const safeAddress = userAddress;
    const safeCourseId = BigInt(courseId || 1);
    const score = 99n;
    const correctRate = 100n;
    const safeDifficulty = BigInt(difficulty || 1);
    const video_valid = true;
    const userNonce = BigInt(nonce || 0);

    const messageHash = ethers.solidityPackedKeccak256(
      ["address", "uint256", "uint256", "uint256", "uint256", "bool", "uint256"],
      [safeAddress, safeCourseId, score, correctRate, safeDifficulty, video_valid, userNonce]
    );

    const wallet = new ethers.Wallet("0xaf9d7efec02fb0479c3ee2443a72ab3ae01e0bfba90d1e85c13870ed6becd0ad");
    const signature = await wallet.signMessage(ethers.getBytes(messageHash));

    return NextResponse.json({
      success: true,
      score: Number(score),
      correctRate: Number(correctRate),
      video_valid,
      signature
    }, { status: 200, headers: corsHeaders });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500, headers: corsHeaders });
  }
}