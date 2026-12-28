import { GEMINI_API_KEY, GEMINI_MODELS, MATERIALS } from '../constants/config';

const PROMPT = `Você é um assistente de reciclagem para moradores de Fortaleza/CE, no Brasil.
Analise o item informado e responda SOMENTE com um JSON válido, sem texto extra, neste formato:
{
  "item": "nome curto do item",
  "material": "material principal (ex.: plástico PP, vidro, papelão, alumínio)",
  "recyclable": true ou false,
  "howToPrepare": "como preparar o item para descarte, em 1 ou 2 frases",
  "whereToDispose": "onde descartar, em 1 ou 2 frases",
  "ecopointTypes": ["tipos de ecoponto que aceitam o item"]
}
Em "ecopointTypes" use apenas valores desta lista: ${MATERIALS.join(', ')}.
Se não for possível identificar o item, use "recyclable": false e explique em "howToPrepare".`;

function extractJson(text) {
  const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  return JSON.parse(cleaned.slice(start, end + 1));
}

// RF08: uses the Gemini API to tell whether a waste item is recyclable and how to dispose of it.
export async function analyzeWaste({ text, photoBase64 }) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY.startsWith('your_') || GEMINI_API_KEY.startsWith('COLE')) {
    throw new Error('A chave do Gemini ainda não foi configurada no arquivo .env (EXPO_PUBLIC_GEMINI_API_KEY).');
  }
  if (!text?.trim() && !photoBase64) {
    throw new Error('Descreva o item ou tire uma foto.');
  }

  const parts = [{ text: `${PROMPT}\n\nItem descrito pelo usuário: ${text?.trim() || '(veja a imagem)'}` }];
  if (photoBase64) parts.push({ inlineData: { mimeType: 'image/jpeg', data: photoBase64 } });

  const body = JSON.stringify({
    contents: [{ role: 'user', parts }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
  });

  let lastError = null;
  for (const model of GEMINI_MODELS) {
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 25000);
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
          body: body,
          signal: controller.signal,
        }
      );
      if (resp.status === 404) {
        lastError = new Error(`Modelo ${model} indisponível.`);
        continue;
      }
      if (!resp.ok) {
        throw new Error(
          resp.status === 400 || resp.status === 403
            ? 'Chave do Gemini inválida ou sem permissão.'
            : resp.status === 429
            ? 'Limite de uso da IA atingido. Tente novamente em instantes.'
            : `Erro da IA (${resp.status}).`
        );
      }
      const json = await resp.json();
      const output = (json?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
      if (!output) throw new Error('A IA não retornou resposta.');
      const r = extractJson(output);
      const rawTypes = r.ecopointTypes || r.tiposEcoponto || [];
      return {
        item: r.item || 'Item',
        material: r.material || '-',
        recyclable: Boolean(r.recyclable ?? r.reciclavel),
        howToPrepare: r.howToPrepare || r.comoPreparar || '-',
        whereToDispose: r.whereToDispose || r.ondeDescartar || '-',
        ecopointTypes: rawTypes.filter((t) => MATERIALS.includes(t)),
      };
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('A IA demorou demais para responder.');
      throw e;
    } finally {
      clearTimeout(deadline);
    }
  }
  throw lastError || new Error('Nenhum modelo do Gemini está disponível.');
}
