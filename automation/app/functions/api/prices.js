// Cloudflare Pages Function —— GET /api/prices
// 作用：用飞书自建应用的凭证，读取「价格主表」记录，返回给前端工作台。
// 密钥不写在代码里，全部从 Cloudflare 环境变量读取：
//   FEISHU_APP_ID        自建应用 App ID
//   FEISHU_APP_SECRET    自建应用 App Secret
//   FEISHU_APP_TOKEN     多维表格的 app_token（见 README-部署.md 怎么取）
//   FEISHU_PRICE_TABLE_ID 价格主表的 table_id

const BASE = 'https://open.feishu.cn/open-apis';

// 飞书国家中文 -> 前端用的 key
const CO = {
  '菲律宾':'philippines', '印尼':'indonesia', '泰国':'thailand',
  '越南':'vietnam', '马来西亚':'malaysia', '新加坡':'singapore',
};

async function getToken(env) {
  const r = await fetch(`${BASE}/auth/v3/tenant_access_token/internal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ app_id: env.FEISHU_APP_ID, app_secret: env.FEISHU_APP_SECRET }),
  });
  const j = await r.json();
  if (j.code !== 0) throw new Error('获取 token 失败: ' + j.msg);
  return j.tenant_access_token;
}

export async function onRequestGet({ env }) {
  try {
    const token = await getToken(env);
    const url = `${BASE}/bitable/v1/apps/${env.FEISHU_APP_TOKEN}/tables/${env.FEISHU_PRICE_TABLE_ID}/records?page_size=200`;
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    const j = await r.json();
    if (j.code !== 0) throw new Error('读取多维表格失败: ' + j.msg);

    const items = (j.data.items || []).map(rec => {
      const f = rec.fields;
      return {
        id:    txt(f['编号']),
        co:    CO[txt(f['国家'])] || txt(f['国家']),
        cat:   txt(f['业务大类']),
        name:  txt(f['明细项']),
        unit:  txt(f['计价单位']),
        cost:  num(f['成本价']),
        price: num(f['对外价']),
        days:  num(f['周期(工作日)']),
        status: txt(f['状态']),
      };
    }).filter(x => x.id && x.status !== '停用');

    return json({ ok: true, items });
  } catch (e) {
    return json({ ok: false, error: String(e.message || e) }, 500);
  }
}

// 飞书字段值可能是字符串、数字，或 [{text}] 数组，统一取文本/数字
function txt(v) {
  if (v == null) return '';
  if (Array.isArray(v)) return v.map(x => (x && x.text) || x).join('');
  if (typeof v === 'object') return v.text || '';
  return String(v);
}
function num(v) { const n = parseFloat(txt(v)); return isNaN(n) ? 0 : n; }
function json(o, s = 200) {
  return new Response(JSON.stringify(o), {
    status: s,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  });
}
