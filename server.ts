import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY not found in environment variables.");
    }
    geminiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Tax Consultant Endpoint
app.post("/api/consultant", async (req, res) => {
  try {
    const {
      simulationData,
      userQuestion,
    } = req.body;

    const ai = getGeminiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: "Chave de API Gemini não configurada no servidor.",
        fallback: true,
      });
    }

    const systemInstruction = `Você é um Consultor Tributário Sênior brasileiro, especialista na Reforma Tributária sobre o Consumo (Emenda Constitucional 132/2023, PEC 45/2019, PLP 68/2024 e PLP 108/2024), com foco exclusivo nos impactos para empresas optantes pelo Simples Nacional (LC 123/2006) a partir de 2027.

Seu objetivo é fornecer uma análise consultiva técnica, prática, fundamentada e estratégica sobre a decisão da empresa:
- Cenário 1: Recolhimento Unificado no DAS (empresa paga DAS integral; cliente PJ toma crédito restrito à parcela de IBS/CBS embutida no DAS, cerca de 33% a 45% do DAS).
- Cenário 2: Sistema Híbrido (empresa opta por recolher IBS/CBS pelo regime regular não-cumulativo por fora do Simples com débito de 26,5% e crédito de 26,5% nas compras; o DAS é reduzido sem PIS, COFINS, ICMS/ISS; cliente PJ toma crédito integral de 26,5%).

Diretrizes da sua resposta:
1. Tom: Profissional, consultivo, seguro e didático para empresários e contadores.
2. Destaque os 3 pilares cruciais:
   - Impacto no Fluxo de Caixa (custo de imposto líquido e margem)
   - Competitividade Comercial (fator B2B vs B2C: risco de perder clientes PJ no Simples Unificado vs preço final)
   - Ponto de Equilíbrio e Estrutura de Custos (compras com crédito vs folha de pagamento que não gera crédito)
3. Formate com clareza em Markdown, com subtítulos, pontos em destaque, números formatados em R$ e % e uma Conclusão Estratégica clara (Recomendação).`;

    const prompt = `Analise a seguinte simulação de empresa do Simples Nacional para o ano de 2027:

DADOS DA EMPRESA E SIMULAÇÃO:
${JSON.stringify(simulationData, null, 2)}

${userQuestion ? `PERGUNTA / DÚVIDA ESPECÍFICA DO EMPRESÁRIO: "${userQuestion}"` : 'Elabore um Parecer Tributário e Estratégico Completo avaliando se a empresa deve permanecer no Simples Unificado ou migrar para o Sistema Híbrido em 2027.'}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.4,
      },
    });

    return res.json({
      analysis: response.text,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Erro na consulta com Gemini:", error);
    return res.status(500).json({
      error: error?.message || "Falha ao gerar parecer tributário com IA.",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Simulador Tributário rodando em http://0.0.0.0:${PORT}`);
  });
}

startServer();
