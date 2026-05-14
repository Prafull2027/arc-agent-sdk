# Arc Agent SDK

MCP-powered SDK for AI agents on Arc Testnet.

## Install
```bash
git clone https://github.com/Prafull2027/arc-agent-sdk
cd arc-agent-sdk
npm install
```

## Tools (12 total)
- arc_create_wallet
- arc_check_balance
- arc_send_usdc
- arc_get_network_stats
- arc_hash_deliverable
- arc_create_job
- arc_get_job
- arc_submit_deliverable
- arc_release_payment
- arc_dispute_job
- arc_import_wallet
- arc_get_address

## Add to Claude Desktop
```json
{
  "mcpServers": {
    "arc-agent": {
      "command": "node",
      "args": ["/path/to/arc-agent-sdk/src/server.js"]
    }
  }
}
```

## Network
- Chain ID: 5042002
- RPC: https://rpc.testnet.arc.network
- Gas Token: USDC
- Explorer: https://testnet.arcscan.app
