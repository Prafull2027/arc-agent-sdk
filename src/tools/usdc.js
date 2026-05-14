import { ethers } from 'ethers';
import { getProvider, getSigner, parseUsdc, formatUsdc } from '../utils/provider.js';
import { ARC, ABI } from '../config.js';

export const arc_check_balance = {
  name: 'arc_check_balance',
  description: 'Check USDC balance for any Arc Testnet address.',
  inputSchema: {
    type: 'object',
    properties: { address: { type: 'string' } },
    required: ['address'],
  },
  async execute({ address }) {
    const provider = getProvider();
    const native   = await provider.getBalance(address);
    const usdc     = new ethers.Contract(ARC.contracts.USDC, ABI.ERC20, provider);
    const [raw, dec] = await Promise.all([usdc.balanceOf(address), usdc.decimals()]);
    return {
      success: true,
      address,
      nativeGas:   formatUsdc(native, 18) + ' USDC (gas)',
      usdc:        formatUsdc(raw, dec) + ' USDC',
      explorerUrl: `${ARC.explorer}/address/${address}`,
    };
  },
};

export const arc_send_usdc = {
  name: 'arc_send_usdc',
  description: 'Send USDC to another address on Arc Testnet.',
  inputSchema: {
    type: 'object',
    properties: {
      privateKey: { type: 'string' },
      to:         { type: 'string' },
      amount:     { type: 'number' },
    },
    required: ['privateKey', 'to', 'amount'],
  },
  async execute({ privateKey, to, amount }) {
    const signer = getSigner(privateKey);
    const usdc   = new ethers.Contract(ARC.contracts.USDC, ABI.ERC20, signer);
    const wei    = parseUsdc(amount, 6);
    const bal    = await usdc.balanceOf(signer.address);
    if (bal < wei) throw new Error(`Insufficient USDC. Have ${formatUsdc(bal,6)}, need ${amount}`);
    const tx   = await usdc.transfer(to, wei);
    const rcpt = await tx.wait();
    return { success: true, txHash: tx.hash, from: signer.address, to, amount: `${amount} USDC`, blockNumber: rcpt.blockNumber, explorerUrl: `${ARC.explorer}/tx/${tx.hash}` };
  },
};

export const arc_get_network_stats = {
  name: 'arc_get_network_stats',
  description: 'Get Arc Testnet block number and gas price.',
  inputSchema: { type: 'object', properties: {}, required: [] },
  async execute() {
    const provider = getProvider();
    const [block, fee] = await Promise.all([provider.getBlockNumber(), provider.getFeeData()]);
    return { success: true, network: ARC.name, chainId: ARC.chainId, blockNumber: block, gasPrice: ethers.formatUnits(fee.gasPrice ?? 0n, 'gwei') + ' Gwei', explorerUrl: ARC.explorer };
  },
};
