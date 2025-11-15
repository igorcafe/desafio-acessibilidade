import fastify from "fastify";
import cors from "@fastify/cors";
import { JSDOM } from "jsdom";

const server = fastify();

type AnalysisRequest = {
  url: string;
};

type AnalysisResultResponse = {
  result: {
    id: string;
    message: string;
    ok: boolean;
    data?: any;
  }[];
};

// timeout executa um timeout numa Promise, para facilitar simular tempo de processamento
const timeout = (ms: number) =>
  new Promise((resolve, reject) => {
    setTimeout(resolve, ms);
  });

server.post("/api/analyse", async (request, reply) => {
  const payload = request.body as AnalysisRequest;

  const response = await fetch(payload.url);
  const html = await response.text();

  const dom = new JSDOM(html);
  const document = dom.window.document;

  const result: AnalysisResultResponse = {
    result: [],
  };

  if (!document.title?.trim()) {
    result.result.push({
      id: "title",
      message: "Título vazio",
      ok: false,
    });
  } else {
    result.result.push({
      id: "title",
      message: "Título preenchido",
      ok: true,
    });
  }

  let imageCount = 0;
  let imageNoAltCount = 0;

  for (const img of document.querySelectorAll("img")) {
    imageCount++;
    if (!img.alt?.trim()) {
      imageNoAltCount++;
    }
  }

  let imageMessage = "";
  let imageStatus = true;

  if (imageNoAltCount > 0) {
    imageStatus = false;
    imageMessage =
      `${imageNoAltCount} das ${imageCount} imagens não possui texto alternativo`;
  } else if (imageCount > 0) {
    imageMessage = `Todas as ${imageCount} imagens possuem texto alternativo`;
  } else {
    imageMessage = `Não foram encontradas imagens`;
  }

  result.result.push({
    id: "images",
    message: imageMessage,
    ok: imageStatus,
    data: {
      total: imageCount,
      incorrect: imageNoAltCount,
    },
  });

  let inputCount = 0;
  let inputNoLabelCount = 0;

  for (const input of document.querySelectorAll("input")) {
    inputCount++;
    if (!input.id || !document.querySelector(`label[for=${input.id}]`)) {
      inputNoLabelCount++;
    }
  }

  let inputMessage = "Não foram encontrados inputs";
  let inputStatus = true;

  if (inputNoLabelCount > 0) {
    inputStatus = false;
    inputMessage =
      `${inputNoLabelCount} dos ${inputCount} inputs não possuem label associado por id`;
  } else if (inputCount > 0) {
    inputMessage =
      `Todos os ${inputCount} inputs possuem label associado por id`;
  }

  result.result.push({
    id: "inputs",
    message: inputMessage,
    ok: inputStatus,
    data: {
      total: inputCount,
      incorrect: inputNoLabelCount,
    },
  });

  return result;
});

server.listen({ host: "0.0.0.0", port: 3000 }, (err, address) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Server listening at ${address}`);
});
