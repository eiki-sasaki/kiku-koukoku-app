// Vercel Serverless Function: 本物のAI（Gemini）で見出し案・サブコピー案・改善提案を返す
// APIキーは環境変数 GEMINI_API_KEY に設定する（コードには書かない）
// ローカル（file:// や静的配信）では /api/ai が無いので、フロント側がルールベースに自動フォールバックする

const TYPE_LABEL = { event: "イベント告知", product: "商品販売", member: "メンバー募集", brand: "認知・ブランディング（CM風）" };

function clean(v, max = 200) {
  return String(v ?? "").slice(0, max).trim();
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST only" });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not set" });
  }

  const body = typeof req.body === "string" ? safeParse(req.body) : (req.body || {});
  const input = {
    type: TYPE_LABEL[body.type] || "イベント告知",
    brand: clean(body.brand, 60),
    headline: clean(body.headline, 60),
    sub: clean(body.sub, 120),
    meta: clean(body.meta, 80),       // 日時・場所
    price: clean(body.price, 20),
    old: clean(body.old, 20),
    voice: clean(body.voice, 120),
    limit: clean(body.limit, 60),     // 締切・残り
    cta: clean(body.cta, 30),
    weakPoints: Array.isArray(body.weakPoints) ? body.weakPoints.map((s) => clean(s, 120)).slice(0, 8) : []
  };

  const prompt = `あなたは心理学・行動経済学に基づく広告コピーの専門家です。
次の入力から、ポスター／ネット広告の見出し案・サブコピー案・改善提案を作ってください。

【広告の種類】${input.type}
【店名・ブランド名】${input.brand || "（未入力）"}
【今の見出し】${input.headline || "（未入力）"}
【今のサブコピー】${input.sub || "（未入力）"}
【日時・場所】${input.meta || "（未入力）"}
【価格】${input.price ? "¥" + input.price : "（未入力）"}${input.old ? "（通常価格 ¥" + input.old + "）" : ""}
【お客さんの声】${input.voice || "（未入力）"}
【締切・残り】${input.limit || "（未入力）"}
【ボタンの言葉】${input.cta || "（未入力）"}
【心理学チェックで弱い点】${input.weakPoints.length ? input.weakPoints.join(" / ") : "なし（8項目すべて○）"}

ルール:
- 見出しは15文字以内、3秒で伝わる短さ。型は「数字」「ベネフィット」「問いかけ」「期限」を使い分ける
- サブコピーは40文字前後、具体的なベネフィットを1つ
- 「認知・ブランディング（CM風）」のときは、テレビCMのように目に入って覚えてもらうことが目的。値段・締切・購入を促すボタン文句は提案しない。見出しは印象に残る一言（世界観・季節・単純接触・問いかけの型）、サブコピーは雰囲気や店名の記憶につながる文にする。改善提案でも「値段やボタンを足す」方向は出さない
- 声・価格・締切・実績は、入力にある本当のことだけを使う。入力にない数字や口コミを作らない
- 改善提案は、弱い点ごとに「何をどう直すか」と「なぜ効くか（心理学の根拠）」を1文ずつ
- 日本語で、やさしく具体的に

次のJSONだけを返してください（説明文は不要）:
{"ideas":[{"tag":"数字|ベネフィット|問いかけ|期限|社会的証明|世界観|季節|単純接触","field":"headline|sub","txt":"案の文"}],"points":[{"title":"項目名","advice":"直し方と、なぜ効くか"}]}
ideas は見出し案4つ＋サブコピー案2つの計6つ。points は弱い点の数だけ（なければ空配列）。`;

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.8 }
        })
      }
    );
    if (!r.ok) {
      const detail = await r.text().catch(() => "");
      console.error("Gemini API error", r.status, detail.slice(0, 300));
      return res.status(502).json({ error: "AI request failed" });
    }
    const data = await r.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    const parsed = safeParse(text);
    if (!parsed || !Array.isArray(parsed.ideas) || !parsed.ideas.length) {
      return res.status(502).json({ error: "AI returned no ideas" });
    }
    const ideas = parsed.ideas.slice(0, 8).map((i) => ({
      tag: clean(i.tag, 12) || "AI",
      field: i.field === "sub" ? "sub" : "headline",
      txt: clean(i.txt, 80)
    })).filter((i) => i.txt);
    const points = (Array.isArray(parsed.points) ? parsed.points : []).slice(0, 8).map((p) => ({
      title: clean(p.title, 40),
      advice: clean(p.advice, 200)
    })).filter((p) => p.title && p.advice);
    return res.status(200).json({ ideas, points, source: "gemini" });
  } catch (e) {
    console.error("AI handler error", e);
    return res.status(500).json({ error: "AI handler error" });
  }
}

function safeParse(s) {
  try { return JSON.parse(s); } catch { return null; }
}
