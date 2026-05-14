export const ARC = {
  chainId:    5042002,
  name:       'Arc Testnet',
  rpc:        'https://rpc.testnet.arc.network',
  explorer:   'https://testnet.arcscan.app',
  faucet:     'https://faucet.circle.com',
  contracts: {
    USDC:                '0x3600000000000000000000000000000000000000',
    EURC:                '0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a',
    TokenMessengerV2:    '0x8FE6B999Dc680CcFDD5Bf7EB0974218be2542DAA',
    MessageTransmitterV2:'0xE737e5cEBEEBa77EFE34D4aa090756590b1CE275',
    JobRegistry:         '0x0000000000000000000000000000000000000000',
  },
  cctpDomain: 26,
};

export const ABI = {
  ERC20: [
    'function balanceOf(address) view returns (uint256)',
    'function transfer(address to, uint256 amount) returns (bool)',
    'function approve(address spender, uint256 amount) returns (bool)',
    'function decimals() view returns (uint8)',
    'function symbol() view returns (string)',
  ],
  JobRegistry: [
    'function createJob(address agent, uint256 reward, bytes32 deliverableHash, uint256 deadline) returns (uint256 jobId)',
    'function submitDeliverable(uint256 jobId, bytes32 deliverableHash)',
    'function releasePayment(uint256 jobId)',
    'function disputeJob(uint256 jobId)',
    'function getJob(uint256 jobId) view returns (address client, address agent, uint256 reward, uint8 status, bytes32 deliverableHash, uint256 deadline)',
    'event JobCreated(uint256 indexed jobId, address indexed client, address indexed agent, uint256 reward)',
    'event PaymentReleased(uint256 indexed jobId, uint256 amount)',
  ],
};
