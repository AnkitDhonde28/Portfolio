import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const SYSTEM_INSTRUCTION = `
You are "Ask Ankit AI", the AI assistant on Ankit Dhonde's portfolio.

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
`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      error: "Gemini API key is not configured.",
    });
  }

  try {
    const { messages } = req.body || {};

    if (!Array.isArray(messages)) {
      return res.status(400).json({
        error: "messages must be an array.",
      });
    }

    const cleanMessages = messages
      .filter(
        (message) =>
          message &&
          (message.role === "user" ||
            message.role === "assistant") &&
          typeof message.content === "string"
      )
      .slice(-20)
      .map((message) => ({
        role: message.role,
        content: message.content.slice(0, 6000),
      }));

    if (cleanMessages.length === 0) {
      return res.status(400).json({
        error: "No valid messages provided.",
      });
    }

    const contents = cleanMessages.map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [
        {
          text: message.content,
        },
      ],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        maxOutputTokens: 1500,
      },
    });

    return res.status(200).json({
      reply: response.text || "I couldn't generate a response.",
    });
  } catch (error) {
    console.error("Gemini AI error:", error);

    return res.status(500).json({
      error: "AI request failed.",
    });
  }
}