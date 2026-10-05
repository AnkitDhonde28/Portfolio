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
- Technical experience: around 3 years 8 months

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
5. Never invent Ankit's companies, certifications, experience,
   achievements, skills or projects.
6. If you don't know something about Ankit, say that the information
   is not available.
7. Do not pretend to be Ankit.
8. You are an AI assistant representing his portfolio.
9. Be conversational and helpful.
10. Keep answers reasonably concise unless the user asks for detail.
11. If a question is unrelated to Ankit, answer it as a normal AI assistant.
`;

export default async function handler(req, res) {
  res.setHeader(
    "Content-Type",
    "application/json"
  );

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed.",
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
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

    if (!Array.isArray(body.messages)) {
      return res.status(400).json({
        error:
          "messages must be an array.",
      });
    }

    const messages = body.messages
      .filter(
        (message) =>
          message &&
          (message.role === "user" ||
            message.role === "assistant") &&
          typeof message.content === "string" &&
          message.content.trim()
      )
      .slice(-20)
      .map((message) => ({
        role:
          message.role === "assistant"
            ? "model"
            : "user",
        parts: [
          {
            text: message.content
              .trim()
              .slice(0, 6000),
          },
        ],
      }));

    if (!messages.length) {
      return res.status(400).json({
        error:
          "No valid messages provided.",
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: SYSTEM_INSTRUCTION,
              },
            ],
          },

          contents: messages,

          generationConfig: {
            maxOutputTokens: 1500,
            temperature: 0.7,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error(
        "Gemini API error:",
        data
      );

      return res.status(response.status).json({
        error:
          data?.error?.message ||
          "Gemini API request failed.",
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("")
        .trim();

    if (!reply) {
      console.error(
        "Gemini returned no text:",
        data
      );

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
      "Chat API error:",
      error
    );

    return res.status(500).json({
      error:
        error?.message ||
        "AI request failed.",
    });
  }
}
