import { ethers } from 'ethers';
import { ARC } from '../config.js';

export function getProvider() {
  return new ethers.JsonRpcProvider(ARC.rpc, {
    chainId: ARC.chainId,
    name: ARC.name,
  });
}

export function getSigner(privateKey) {
  return new ethers.Wallet(privateKey, getProvider());
}

export function createWallet() {
  const w = ethers.Wallet.createRandom();
  return { address: w.address, privateKey: w.privateKey, mnemonic: w.mnemonic?.phrase };
}

export function walletFromMnemonic(mnemonic, index = 0) {
  const path = `m/44'/60'/0'/0/${index}`;
  const w = ethers.HDNodeWallet.fromMnemonic(ethers.Mnemonic.fromPhrase(mnemonic), path);
  return { address: w.address, privateKey: w.privateKey, path };
}

export function formatUsdc(amount, decimals = 6) {
  return ethers.formatUnits(amount, decimals);
}

export function parseUsdc(amount, decimals = 6) {
  return ethers.parseUnits(String(amount), decimals);
}
