import fastify from "fastify";
import { JSDOM } from "jsdom";

const server = fastify({
  logger: true,
});

type AnalysisRequest = {
  url: string;
};

type AnalysisResultResponse = {
  results: {
    id: string;
    title: string;
    body: string;
    status: "ok" | "critical";
  }[];
  error?: {
    user_message: string;
  };
};

// O preflight não estava funcionando e tive que fazer essa gambiarrinha para o
// browser poder fazer OPTIONS /endpoint sem retornar 404
//
// Não entendi se é bug do fastify ou erro meu, mas não adiantou usar o plugin
// fastify/cors para isso
server.addHook("onRequest", (request, reply, next) => {
  reply.header("Access-Control-Allow-Origin", "http://localhost:8080"); // TODO: variavel env
  reply.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
  reply.header("Access-Control-Allow-Headers", "Content-Type");
  if (request.method === "OPTIONS") {
    reply.code(204).send();
    return;
  }
  next();
});

server.post("/api/analyse", async (request, reply) => {
  const payload = request.body as AnalysisRequest;

  const result: AnalysisResultResponse = {
    results: [],
  };

  try {
    new URL(payload?.url);
  } catch (err) {
    result.error = {
      user_message: "A URL informada não é válida",
    };
    return reply.status(400).send(result);
  }

  let html: string;
  try {
    const response = await fetch(payload.url);
    if (response.status >= 400) {
      throw new Error("page not available");
    }
    html = await response.text();
  } catch (err) {
    result.error = {
      user_message: "Ocorreu um erro ao consultar a URL informada",
    };
    return reply.status(500).send(result);
  }

  const dom = new JSDOM(html, { includeNodeLocations: true });
  const document = dom.window.document;

  const titleEl = document.head.querySelector("title");

  const titleResult = {
    id: "title",
    title: "Título da página preenchido",
    body:
      "O título da página é importante para usuários que usam leitores de tela tenham um melhor contexto do que estão acessando.",
    status: "ok",
    elements: [
      {
        ...dom.nodeLocation(titleEl),
        html: titleEl.outerHTML,
      },
    ],
  };

  if (!document.title?.trim()) {
    titleResult.title = "Título da página vazio";
    titleResult.status = "critical";
  }

  result.results.push(titleResult);

  let imageCount = 0;
  let imageNoAltCount = 0;

  const images = document.querySelectorAll("img");
  const imagesNoAlt = [];
  for (const img of images) {
    imageCount++;
    if (!img.alt?.trim()) {
      imagesNoAlt.push(img);
      imageNoAltCount++;
    }
  }

  let imageMessage = "";
  let imageStatus = "ok";

  if (imageNoAltCount > 0) {
    imageStatus = "critical";
    imageMessage =
      `${imageNoAltCount} das ${imageCount} imagens não possui texto alternativo`;
  } else if (imageCount > 0) {
    imageMessage = `Todas as ${imageCount} imagens possuem texto alternativo`;
  } else {
    imageMessage = `Não foram encontradas imagens`;
  }

  result.results.push({
    id: "images",
    title: imageMessage,
    body:
      "O atributo alt (texto alternativo) é necessário para que usuários de leitores de tela possam compreender o conteúdo da imagem.",
    status: imageStatus,
    elements: imagesNoAlt.map((el) => ({
      ...dom.nodeLocation(el),
      html: el.outerHTML,
    })),
  });

  let inputCount = 0;
  let inputNoLabelCount = 0;

  const inputs = document.querySelectorAll("input");
  const inputsNoAlt = [];

  for (const input of inputs) {
    inputCount++;

    const shouldHaveLabel = [
      "text",
      "email",
      "number",
      "tel",
      "url",
      "search",
      "password",
      "checkbox",
      "radio",
    ].includes(input.type);
    if (!shouldHaveLabel) {
      continue;
    }

    if (!input.id || !document.querySelector(`label[for=${input.id}]`)) {
      inputsNoAlt.push(input);
      inputNoLabelCount++;
    }
  }

  let inputMessage = "Não foram encontrados inputs";
  let inputStatus = "ok";

  if (inputNoLabelCount > 0) {
    inputStatus = "critical";
    inputMessage =
      `${inputNoLabelCount} dos ${inputCount} inputs não possuem label associado por id`;
  } else if (inputCount > 0) {
    inputMessage =
      `Todos os ${inputCount} inputs possuem label associado por id`;
  }

  result.results.push({
    id: "inputs",
    title: inputMessage,
    body:
      "Os labels em inputs são importantes para usuários que utilizam tecnologias assistivas para interação e preenchimento dos dados.",
    status: inputStatus,
    elements: inputsNoAlt.map((el) => ({
      ...dom.nodeLocation(el),
      html: el.outerHTML,
    })),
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
