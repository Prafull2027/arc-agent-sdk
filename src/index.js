export { ARC, ABI } from './config.js';
export { getProvider, getSigner, createWallet, walletFromMnemonic, formatUsdc, parseUsdc } from './utils/provider.js';
export { arc_create_wallet, arc_import_wallet, arc_get_address } from './tools/wallet.js';
export { arc_check_balance, arc_send_usdc, arc_get_network_stats } from './tools/usdc.js';
export { arc_hash_deliverable, arc_create_job, arc_get_job, arc_submit_deliverable, arc_release_payment, arc_dispute_job } from './tools/escrow.js';

import { arc_create_wallet, arc_import_wallet, arc_get_address } from './tools/wallet.js';
import { arc_check_balance, arc_send_usdc, arc_get_network_stats } from './tools/usdc.js';
import { arc_hash_deliverable, arc_create_job, arc_get_job, arc_submit_deliverable, arc_release_payment, arc_dispute_job } from './tools/escrow.js';

export const ALL_TOOLS = [
  arc_create_wallet, arc_import_wallet, arc_get_address,
  arc_check_balance, arc_send_usdc, arc_get_network_stats,
  arc_hash_deliverable, arc_create_job, arc_get_job,
  arc_submit_deliverable, arc_release_payment, arc_dispute_job,
];

export const TOOL_MAP = Object.fromEntries(ALL_TOOLS.map(t => [t.name, t]));
