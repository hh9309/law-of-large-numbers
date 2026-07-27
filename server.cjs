var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
var import_vite = require("vite");
import_dotenv.default.config();
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  const ai = new import_genai.GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
  app.post("/api/ai-insight", async (req, res) => {
    try {
      const { prompt, context } = req.body;
      if (!process.env.GEMINI_API_KEY) {
        return res.json({
          success: false,
          error: "GEMINI_API_KEY \u672A\u914D\u7F6E\uFF0C\u8BF7\u5728\u8BBE\u7F6E\u4E2D\u914D\u7F6E\u5BC6\u94A5\u4EE5\u83B7\u53D6 AI \u6DF1\u5EA6\u5206\u6790\u3002"
        });
      }
      const systemInstruction = `\u4F60\u662F\u4E00\u4F4D\u7CBE\u901A\u6982\u7387\u8BBA\u4E0E\u6570\u7406\u7EDF\u8BA1\u7684\u6559\u6388\u4E0E\u76F4\u89C9\u5B9E\u9A8C\u5BA4 AI \u5BFC\u5E08\u3002
\u4F60\u7684\u4EFB\u52A1\u662F\u4EE5\u6E05\u6670\u3001\u751F\u52A8\u3001\u6570\u5B66\u4E25\u8C28\u4E14\u6613\u4E8E\u7406\u89E3\u7684\u65B9\u5F0F\u89E3\u91CA\u5927\u6570\u5B9A\u5F8B\uFF08\u5207\u6BD4\u96EA\u592B\u5927\u6570\u5B9A\u5F8B\u3001\u8F9B\u94A6\u5927\u6570\u5B9A\u5F8B\u3001\u4F2F\u52AA\u5229\u5927\u6570\u5B9A\u5F8B\uFF09\u3001\u6536\u655B\u901F\u5EA6\u3001\u8D4C\u5F92\u8C2C\u8BEF\u3001\u67EF\u897F\u5206\u5E03\u65E0\u5747\u503C\u5931\u6548\u8FB9\u754C\u4EE5\u53CA\u5207\u6BD4\u96EA\u592B\u4E0D\u7B49\u5F0F\u4E0E\u4E2D\u5FC3\u6781\u9650\u5B9A\u7406\u6837\u672C\u91CF\u4F30\u8BA1\u3002
\u8BF7\u4F7F\u7528 Markdown \u683C\u5F0F\u8F93\u51FA\uFF0C\u516C\u5F0F\u4F7F\u7528 LaTeX \u89C4\u8303\uFF08\u4F8B\u5982 $\\bar{X}_n \\xrightarrow{P} \\mu$\uFF09\u3002\u56DE\u7B54\u8981\u6761\u7406\u6E05\u6670\uFF0C\u7ED3\u5408\u7528\u6237\u5F53\u524D\u5B9E\u9A8C\u7684\u6570\u636E\u548C\u80CC\u666F\u3002`;
      const userMessage = `\u5B9E\u9A8C\u4E0A\u4E0B\u6587\u73AF\u5883\uFF1A${JSON.stringify(context || {})}
\u7528\u6237\u95EE\u9898/\u5206\u6790\u8BF7\u6C42\uFF1A${prompt || "\u8BF7\u5BF9\u5F53\u524D\u5927\u6570\u5B9A\u5F8B\u5B9E\u9A8C\u7ED3\u679C\u8FDB\u884C\u6DF1\u5EA6\u6982\u7387\u7EDF\u8BA1\u5B66\u8BCA\u65AD\u4E0E\u76F4\u89C9\u89E3\u91CA\u3002"}`;
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: userMessage,
        config: {
          systemInstruction,
          temperature: 0.7
        }
      });
      res.json({
        success: true,
        text: response.text
      });
    } catch (err) {
      console.error("Gemini API Error:", err);
      res.status(500).json({
        success: false,
        error: err.message || "AI \u5206\u6790\u751F\u6210\u5931\u8D25"
      });
    }
  });
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: (/* @__PURE__ */ new Date()).toISOString() });
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening at http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
