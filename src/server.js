import { ALL_TOOLS, TOOL_MAP } from './index.js';

const log = (...a) => process.stderr.write('[arc-mcp] ' + a.join(' ') + '\n');

function send(obj) {
  const str = JSON.stringify(obj);
  process.stdout.write(`Content-Length: ${Buffer.byteLength(str)}\r\n\r\n${str}`);
}

async function handle(req) {
  const { id, method, params } = req;

  if (method === 'initialize') return { id, result: { protocolVersion:'2024-11-05', capabilities:{ tools:{} }, serverInfo:{ name:'arc-agent-sdk', version:'0.1.0' } } };

  if (method === 'tools/list') return { id, result: { tools: ALL_TOOLS.map(t => ({ name:t.name, description:t.description, inputSchema:t.inputSchema })) } };

  if (method === 'tools/call') {
    const { name, arguments: args } = params;
    const tool = TOOL_MAP[name];
    if (!tool) return { id, result:{ content:[{ type:'text', text: JSON.stringify({ error:`Unknown tool: ${name}` }) }], isError:true } };
    try {
      log(`-> ${name}`);
      const result = await tool.execute(args ?? {});
      log(`<- ${name} OK`);
      return { id, result:{ content:[{ type:'text', text: JSON.stringify(result, null, 2) }] } };
    } catch(e) {
      log(`<- ${name} ERR`, e.message);
      return { id, result:{ content:[{ type:'text', text: JSON.stringify({ error: e.message }) }], isError:true } };
    }
  }

  if (method.startsWith('notifications/')) return null;
  return { id, error:{ code:-32601, message:`Method not found: ${method}` } };
}

let buffer = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', async chunk => {
  buffer += chunk;
  while (true) {
    const end = buffer.indexOf('\r\n\r\n');
    if (end === -1) break;
    const match = buffer.slice(0,end).match(/Content-Length:\s*(\d+)/i);
    if (!match) { buffer = buffer.slice(end+4); break; }
    const len = parseInt(match[1]);
    const body = buffer.slice(end+4);
    if (body.length < len) break;
    const msg = body.slice(0, len);
    buffer = body.slice(len);
    try { const req=JSON.parse(msg); const res=await handle(req); if(res) send(res); } catch(e) { log('parse error',e.message); }
  }
});
process.stdin.on('end', () => process.exit(0));
log(`Arc Agent MCP Server started -- ${ALL_TOOLS.length} tools loaded`);
