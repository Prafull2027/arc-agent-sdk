import { createWallet, walletFromMnemonic, getSigner } from '../utils/provider.js';
import { ARC } from '../config.js';

export const arc_create_wallet = {
  name: 'arc_create_wallet',
  description: 'Create a new Arc wallet. Returns address, privateKey, mnemonic. Store securely.',
  inputSchema: { type: 'object', properties: {}, required: [] },
  async execute(_args) {
    const w = createWallet();
    return { success: true, ...w, network: ARC.name, chainId: ARC.chainId, faucet: ARC.faucet };
  },
};

export const arc_import_wallet = {
  name: 'arc_import_wallet',
  description: 'Import wallet from BIP-39 mnemonic.',
  inputSchema: {
    type: 'object',
    properties: {
      mnemonic: { type: 'string' },
      index:    { type: 'number', default: 0 },
    },
    required: ['mnemonic'],
  },
  async execute({ mnemonic, index = 0 }) {
    return { success: true, ...walletFromMnemonic(mnemonic, index) };
  },
};

export const arc_get_address = {
  name: 'arc_get_address',
  description: 'Get wallet address from a private key.',
  inputSchema: {
    type: 'object',
    properties: { privateKey: { type: 'string' } },
    required: ['privateKey'],
  },
  async execute({ privateKey }) {
    const s = getSigner(privateKey);
    return { success: true, address: s.address, explorerUrl: `${ARC.explorer}/address/${s.address}` };
  },
};
