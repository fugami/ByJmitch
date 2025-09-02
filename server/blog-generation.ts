import OpenAI from "openai";
import { ShowcaseProject } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

export async function generateBlogPost(transcript: string, projectData: ShowcaseProject): Promise<{ content: string }> {
  try {
    const prompt = `Transform this voice transcript into a polished blog post for Jordan Williams' creative portfolio. Preserve the authentic voice and personality while improving structure and readability.

PROJECT DETAILS:
- Title: ${projectData.title}
- Type: ${projectData.projectType}
- Client: ${projectData.clientType}
- Duration: ${projectData.duration || 'Not specified'}
- Tools: ${projectData.tools || 'Not specified'}
- Date: ${projectData.date}

ORIGINAL TRANSCRIPT:
"${transcript}"

INSTRUCTIONS:
- Preserve Jordan's authentic voice, personality, and creative energy from the transcript
- Create an engaging 400-800 word blog post with proper structure
- Use markdown formatting with clear headings and sections
- Incorporate project metadata naturally into the narrative
- Maintain a creative, edgy tone that matches Jordan's portfolio aesthetic
- Structure: Engaging title, compelling intro, project journey/challenges, technical insights, visual elements mention, conclusion with reflection
- Keep the original enthusiasm and personal insights from the voice recording
- Make it feel like Jordan is telling the story, not a formal case study

OUTPUT FORMAT:
Return ONLY the markdown content, starting with # Title and including proper markdown formatting for headings, paragraphs, and emphasis.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a skilled content writer who specializes in transforming voice recordings into engaging blog posts while preserving the speaker's authentic voice and personality."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 1500,
      temperature: 0.7
    });

    const content = response.choices[0].message.content;
    
    if (!content) {
      throw new Error("No content generated from OpenAI");
    }

    return { content };
  } catch (error) {
    console.error("Blog generation error:", error);
    throw new Error("Failed to generate blog post: " + (error as Error).message);
  }
}