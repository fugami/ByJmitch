import OpenAI from "openai";
import { ShowcaseProject } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

export async function organizeTranscript(transcript: string, projectData: ShowcaseProject): Promise<{ content: string }> {
  try {
    const prompt = `Organize this voice transcript into a clear, readable structure while preserving Jordan's authentic voice and thoughts exactly as expressed.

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
- Preserve Jordan's exact words, phrases, and authentic voice - do not rewrite or expand
- Consolidate overlapping or repetitive ideas into cohesive sections
- Create logical headers based on the natural flow of topics in the transcript
- Group related thoughts together under appropriate headings
- Maintain all the original enthusiasm, personality, and specific details
- Keep Jordan's casual tone and speaking style intact
- Only organize and structure - do not add new content or formal language
- Use the transcript content as-is, just better organized

ORGANIZATION APPROACH:
- Identify the main topics Jordan discusses
- Create section headers that reflect these topics naturally
- Group related statements under each header
- Maintain chronological flow where it makes sense
- Preserve all technical details and personal insights exactly as spoken

OUTPUT FORMAT:
Return organized markdown with clear section headers and Jordan's original content grouped logically underneath each header. Be direct and provide the formatted content immediately.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a content organizer. Restructure voice transcripts into clear, readable formats while preserving the speaker's exact words. Be direct and concise in your response."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_completion_tokens: 3500
    });

    // Debug logging to see what OpenAI actually returns
    console.log("OpenAI Response Structure:", JSON.stringify(response, null, 2));
    console.log("Response choices length:", response.choices?.length);
    console.log("First choice:", JSON.stringify(response.choices?.[0], null, 2));
    console.log("Message content:", response.choices?.[0]?.message?.content);
    
    const content = response.choices?.[0]?.message?.content;
    
    if (!content) {
      console.error("No content in OpenAI response. Full response:", JSON.stringify(response, null, 2));
      throw new Error("No content generated from OpenAI");
    }

    return { content };
  } catch (error) {
    console.error("Blog generation error:", error);
    console.error("Error details:", JSON.stringify(error, null, 2));
    throw new Error("Failed to organize transcript: " + (error as Error).message);
  }
}