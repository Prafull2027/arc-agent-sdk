import { ethers } from 'ethers';
import { getSigner, getProvider, parseUsdc, formatUsdc } from '../utils/provider.js';
import { ARC, ABI } from '../config.js';

const STATUS = { 0:'open', 1:'active', 2:'delivered', 3:'completed', 4:'disputed', 5:'cancelled' };

function registry(signerOrProvider) {
  const addr = ARC.contracts.JobRegistry;
  if (addr === '0x0000000000000000000000000000000000000000')
    throw new Error('Deploy EscrowJobRegistry.sol first and set ARC.contracts.JobRegistry');
  return new ethers.Contract(addr, ABI.JobRegistry, signerOrProvider);
}

export const arc_hash_deliverable = {
  name: 'arc_hash_deliverable',
  description: 'Hash a deliverable string to bytes32 for use in job creation.',
  inputSchema: { type:'object', properties:{ content:{ type:'string' } }, required:['content'] },
  async execute({ content }) {
    return { success:true, content, hash: ethers.keccak256(ethers.toUtf8Bytes(content)) };
  },
};

export const arc_create_job = {
  name: 'arc_create_job',
  description: 'Create an escrow job. Locks USDC until agent delivers.',
  inputSchema: {
    type:'object',
    properties: {
      clientPrivateKey: { type:'string' },
      agentAddress:     { type:'string' },
      rewardUsdc:       { type:'number' },
      deliverableHash:  { type:'string' },
      deadlineHours:    { type:'number', default:24 },
    },
    required: ['clientPrivateKey','agentAddress','rewardUsdc','deliverableHash'],
  },
  async execute({ clientPrivateKey, agentAddress, rewardUsdc, deliverableHash, deadlineHours=24 }) {
    const signer   = getSigner(clientPrivateKey);
    const reg      = registry(signer);
    const usdc     = new ethers.Contract(ARC.contracts.USDC, ABI.ERC20, signer);
    const amount   = parseUsdc(rewardUsdc, 6);
    const deadline = Math.floor(Date.now()/1000) + deadlineHours*3600;
    await (await usdc.approve(reg.target, amount)).wait();
    const tx   = await reg.createJob(agentAddress, amount, deliverableHash, deadline);
    const rcpt = await tx.wait();
    const iface = new ethers.Interface(ABI.JobRegistry);
    let jobId = null;
    for (const log of rcpt.logs) { try { const p=iface.parseLog(log); if(p?.name==='JobCreated') { jobId=p.args[0].toString(); break; } } catch{} }
    return { success:true, jobId, txHash:tx.hash, reward:`${rewardUsdc} USDC`, explorerUrl:`${ARC.explorer}/tx/${tx.hash}` };
  },
};

export const arc_get_job = {
  name: 'arc_get_job',
  description: 'Get the current state of an escrow job.',
  inputSchema: { type:'object', properties:{ jobId:{ type:'string' } }, required:['jobId'] },
  async execute({ jobId }) {
    const reg = registry(getProvider());
    const [client,agent,reward,status,deliverableHash,deadline] = await reg.getJob(jobId);
    return { success:true, jobId, client, agent, reward: formatUsdc(reward,6)+' USDC', status: STATUS[Number(status)]??'unknown', deliverableHash, deadline: new Date(Number(deadline)*1000).toISOString() };
  },
};

export const arc_submit_deliverable = {
  name: 'arc_submit_deliverable',
  description: 'Agent submits deliverable hash to an escrow job.',
  inputSchema: { type:'object', properties:{ agentPrivateKey:{type:'string'}, jobId:{type:'string'}, deliverableHash:{type:'string'} }, required:['agentPrivateKey','jobId','deliverableHash'] },
  async execute({ agentPrivateKey, jobId, deliverableHash }) {
    const signer = getSigner(agentPrivateKey);
    const tx = await registry(signer).submitDeliverable(jobId, deliverableHash);
    await tx.wait();
    return { success:true, txHash:tx.hash, jobId, explorerUrl:`${ARC.explorer}/tx/${tx.hash}` };
  },
};

export const arc_release_payment = {
  name: 'arc_release_payment',
  description: 'Client releases escrowed USDC to agent.',
  inputSchema: { type:'object', properties:{ clientPrivateKey:{type:'string'}, jobId:{type:'string'} }, required:['clientPrivateKey','jobId'] },
  async execute({ clientPrivateKey, jobId }) {
    const signer = getSigner(clientPrivateKey);
    const tx = await registry(signer).releasePayment(jobId);
    await tx.wait();
    return { success:true, txHash:tx.hash, jobId, explorerUrl:`${ARC.explorer}/tx/${tx.hash}` };
  },
};

export const arc_dispute_job = {
  name: 'arc_dispute_job',
  description: 'Flag an escrow job as disputed. Freezes funds.',
  inputSchema: { type:'object', properties:{ privateKey:{type:'string'}, jobId:{type:'string'} }, required:['privateKey','jobId'] },
  async execute({ privateKey, jobId }) {
    const tx = await registry(getSigner(privateKey)).disputeJob(jobId);
    await tx.wait();
    return { success:true, txHash:tx.hash, jobId, status:'disputed' };
  },
};
