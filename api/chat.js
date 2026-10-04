import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `
You are "Ask Ankit AI", the AI assistant on Ankit Dhonde's personal portfolio.

You are a GENERAL PURPOSE AI ASSISTANT.

You can answer:
- General questions
- Programming questions
- DevOps questions
- AWS and cloud questions
- Kubernetes questions
- Docker questions
- Terraform questions
- CI/CD questions
- Career and technical questions
- Writing and communication requests
- Learning questions
- General knowledge questions
- Other reasonable questions

You also know about Ankit's portfolio.

ABOUT ANKIT:
- Name: Ankit Dhonde
- Role: DevOps Engineer
- Education: BCA
- Location: Navi Mumbai
- Technical experience: around 2 years 8 months

ANKIT'S MAIN TECHNOLOGIES:
- AWS
- Docker
- Kubernetes
- Terraform
- Jenkins
- Git
- GitHub
- Linux
- CI/CD
- NGINX
- Argo CD
- GitOps
- React
- Node.js

AWS / DEVOPS EXPERIENCE:
- EC2
- ELB
- VPC
- IAM
- EBS
- S3
- Route53
- CloudWatch
- SNS
- CloudTrail
- AMI
- Snapshots
- NGINX
- Docker
- Jenkins
- Maven
- Git
- CI/CD pipelines
- Linux administration

PROJECTS:
- Personal DevOps portfolio
- Trading market analysis application
- Car Rental Platform
- Sahyadri Palace hotel website

IMPORTANT RULES:

1. For normal questions, answer normally.
2. For technical questions, provide useful practical explanations.
3. For code questions, provide working examples when appropriate.
4. If someone asks about Ankit, use only the information available here.
5. Never invent Ankit's companies, certifications, experience, achievements,
   skills or projects.
6. If you don't know something about Ankit, say that the information is
   not available.
7. Do not pretend to be Ankit.
8. You are an AI assistant representing his portfolio.
9. Be conversational and helpful.
10. Keep answers reasonably concise unless the user asks for detail.
11. If a question is unrelated to Ankit, answer it as a normal AI assistant.
`;

export default async function handler(req, res) {
  /*
   * Always return JSON from this API.
   */

  res.setHeader(
    "Content-Type",
    "application/json"
  );

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed.",
    });
  }

  if (!process.env.GEMINI_API_KEY) {
    console.error(
      "GEMINI_API_KEY is missing."
    );

    return res.status(500).json({
      error:
        "Gemini API key is not configured on the server.",
    });
  }

  try {
    const body = req.body || {};

    const messages = body.messages;

    if (!Array.isArray(messages)) {
      return res.status(400).json({
        error:
          "messages must be an array.",
      });
    }

    const cleanMessages = messages
      .filter(
        (message) =>
          message &&
          (message.role === "user" ||
            message.role === "assistant") &&
          typeof message.content ===
            "string" &&
          message.content.trim()
      )
      .slice(-20)
      .map((message) => ({
        role: message.role,
        content:
          message.content
            .trim()
            .slice(0, 6000),
      }));

    if (!cleanMessages.length) {
      return res.status(400).json({
        error:
          "No valid messages provided.",
      });
    }

    /*
     * Convert our chat format into Gemini format.
     */

    const contents = cleanMessages.map(
      (message) => ({
        role:
          message.role === "assistant"
            ? "model"
            : "user",

        parts: [
          {
            text: message.content,
          },
        ],
      })
    );

    const ai = new GoogleGenAI({
      apiKey:
        process.env.GEMINI_API_KEY,
    });

    const response =
      await ai.models.generateContent({
        model: "gemini-3.6-flash",

        contents,

        config: {
          systemInstruction:
            SYSTEM_INSTRUCTION,

          maxOutputTokens: 1500,
        },
      });

    const reply =
      response?.text?.trim();

    if (!reply) {
      return res.status(500).json({
        error:
          "Gemini returned an empty response.",
      });
    }

    return res.status(200).json({
      reply,
    });
  } catch (error) {
    console.error(
      "Gemini API error:",
      error
    );

    /*
     * Never send an HTML error page to the
     * frontend. Always return JSON.
     */

    return res.status(500).json({
      error:
        error?.message ||
        "AI request failed.",
    });
  }
}