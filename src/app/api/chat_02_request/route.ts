import {NextRequest, NextResponse } from "next/server"
import { ChatOpenAI } from "@langchain/openai"
// import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
// import { AzureChatOpenAI } from "@langchain/openai"
// import { ChatPromptTemplate } from "@langchain/core/prompts"
// import { StringOutputParser } from "@langchain/core/output_parsers"


export async function POST(req: NextRequest) {

  // Example Payload
//   {
//     "message": [
//         {
//             "role": "system",
//             "content": "คุณเป็นจัดการฝ่ายการเงินของบริษัท คุญตอบคำถามให้พนักงานในบริษัทในเรื่องการเงิน"
//         },
//         {
//             "role": "user",
//             "content": "สวัสดีครับ ปกติบริษัทเราแบ่งงบการตลาดเป็นกี่เปอร์เซ็นต์ครับ"
//         }
//     ]
//   }


// สร้างตัวแปรรับข้อมูลจาก client
  const body = await req.json()

// ดึงข้อความจาก body 
  const message: [] = body.message ?? []

// สร้าง instance ของ ChatOpenAI (Model ChatGPT)
    // const model = new ChatOpenAI({
    //   model: "gpt-4o-mini",
    //   temperature: 0, // ความสร้างสรรค์ของคำตอบ มีระดับ 0-1 // 0 คือ ตอบตรง ๆ // 1 คือ ตอบแบบสร้างสรรค์
    //   maxTokens: 300, // จำนวนคำตอบสูงสุดที่ต้องการ 300 token
    // })


// Google (Gemini) ===============================================================================
    // สร้าง instance ของ GoogleGenerativeAI
    // const model = new ChatGoogleGenerativeAI({
    //     model: process.env.GOOGLE_MODEL_NAME || "gemini-2.5-flash", // fallback ถ้าไม่มี env var
    //     temperature: 0.7, // ความสร้างสรรค์ของคำตอบ มีระดับ 0-1 // 0 คือ ตอบตรง ๆ // 1 คือ ตอบแบบสร้างสรรค์
    //     maxRetries: 2, // จำนวนครั้งสูงสุดในการลองใหม่
    //     maxOutputTokens: 2048, // จำนวนคำตอบสูงสุดที่ต้องการ 300 token (สำหรับ Gemini)
    // })

// MS Azure AI ===================================================================================
    // สร้าง instance ของ AzureChatOpenAI
    // const model = new AzureChatOpenAI({
    //     model: process.env.AZURE_OPENAI_API_MODEL_NAME || "gpt-5-mini",
    //     maxTokens: 1024,
    //     maxRetries: 2,
    //     azureOpenAIApiKey: process.env.AZURE_OPENAI_API_KEY,
    //     azureOpenAIApiInstanceName: process.env.AZURE_OPENAI_API_INSTANCE_NAME,
    //     azureOpenAIApiDeploymentName: process.env.AZURE_OPENAI_API_DEPLOYMENT_NAME,
    //     azureOpenAIApiVersion: process.env.AZURE_OPENAI_API_VERSION,
    // })

    // OpenRouter ====================================================================================
    // สร้าง instance ของ ChatOpenAI (OpenRouter)
    const model = new ChatOpenAI({
        apiKey: process.env.OPENROUTER_API_KEY,
        model: process.env.OPENROUTER_MODEL_NAME || "qwen/qwen3-235b-a22b-2507", // ชื่อโมเดลที่ต้องการใช้
        cache: false, // ปิดใช้งาน cache
        temperature: 0.7, // ความสร้างสรรค์ของคำตอบ มีระดับ 0-1 // 0 คือ ตอบตรง ๆ // 1 คือ ตอบแบบสร้างสรรค์
        maxTokens: 1000, // จำนวนคำตอบสูงสุดที่ต้องการ 1000 token
            configuration: {
            baseURL: process.env.OPENROUTER_API_BASE,
        },
        streamUsage: false, // ถ้าใช้ stream ต้องตั้งค่าเป็น true
    })


    // Ollama (Local) =================================================================================
    // สร้าง instance ของ Ollama (Local) - ใช้ ChatOpenAI กับ baseURL ของ Ollama
    // const model = new ChatOpenAI({
    //     model: process.env.OLLAMA_MODEL_NAME || "gemma:2b", // ชื่อโมเดลที่ต้องการใช้
    //     temperature: 0.7,
    //     maxTokens: 1000,
    //     configuration: {
    //         baseURL: process.env.OLLAMA_API_BASE || "http://localhost:11434/v1", // URL ของ Ollama API
    //     },
    //     apiKey: "ollama", // Ollama ไม่ต้องการ API key จริง แต่ต้องใส่ค่าอะไรก็ได้
    // })


    // Gradient AI (DigitalOcean) =====================================================================
    // สร้าง instance ของ GradientLLM
    // const model = new GradientLLM({
    //     gradientAccessKey: process.env.GRADIENT_ACCESS_TOKEN || "", // ใส่ Access Token ของคุณ
    //     workspaceId: process.env.GRADIENT_WORKSPACE_ID || "agent-gpt-oss", // ชื่อ Workspace ID ของคุณ
    //     modelSlug: process.env.GRADIENT_MODEL_NAME || "openai-gpt-oss-120b", // ชื่อโมเดลที่ต้องการใช้
    //     inferenceParameters: {
    //         maxGeneratedTokenCount: 2048,
    //         temperature: 0.7,
    //     },
    //     gradientApiUrl: "https://apis.gradient.network/api/v1", // เปลี่ยนเป็น URL ของ DigitalOcean
    // })

// try...catch เช็ค error 
  try {
    const response = await model.invoke(message)

    // ดึงชื่อโมเดลจริงจาก metadata (บาง provider ใส่ model หรือ model_name)
    const meta = response.response_metadata || {}
    const usedModel = meta.model || meta.model_name || "unknown"

    // ส่งกลับทั้งคำตอบและชื่อโมเดล (จะได้เห็นชัดว่า “ตอบจากโมเดลอะไร”)
    return NextResponse.json({
        content: response.content,
        usedModel,
    })

    } catch (error) {
        // Handle error
        console.error("Error:", error)
        return NextResponse.json({ error: "An error occurred" })
    }
}
