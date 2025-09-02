import OpenAI from "openai";
import { ShowcaseProject } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

export async function organizeTranscript(transcript: string, projectData: ShowcaseProject): Promise<{ content: string }> {
  try {
    const prompt = `Organize this voice transcript into a clean, structured format. Remove filler words and phrases while preserving the core ideas. Create clear headers and bullet points.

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
- Remove filler words like "I guess", "you know", "um", "uh", "like", "so", "basically"
- Remove transitional phrases like "I'll start off by", "let me talk about", "I think", "I mean"
- Create logical section headers based on content themes (e.g., "Team", "Inspiration", "Process", "Challenges", "Results", "Tools", "Learnings")
- Convert information into clean bullet points under each header when relevant
- Preserve all important technical details, names, and insights
- Remove redundant or unclear statements
- Keep the essential meaning and enthusiasm while making it concise

EXAMPLES:
Input: "I guess I'll start off by talking about the team. We had Chance as DP, Justin as AC, Avery as a second AC."
Output: 
## Team
- Chance as DP
- Justin as AC  
- Avery as second AC

Input: "This was inspired by South Park and Minted New York's content series"
Output:
## Inspiration
- South Park
- Minted New York's content series

OUTPUT FORMAT:
Return organized markdown with clear section headers (##) and bullet points (-). Be direct and concise.`;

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