
import { GoogleGenAI, Modality } from "@google/genai";
import { VoiceName } from "../types";

/**
 * Uses Gemini to optimize a raw text script for natural Georgian speech.
 * Follows specific phonetic and rhythmic rules for high-end voiceovers.
 */
export async function optimizeScript(text: string): Promise<string> {
  if (!process.env.API_KEY) throw new Error("API Key is missing.");
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const systemInstruction = `
    შენ ხარ ქართული მეტყველების და სარეკლამო სკრიპტების ექსპერტი. შენი ამოცანაა, მომხმარებლის მიერ მოწოდებული ტექსტი გადაამუშაო ისე, რომ მან ჟღერადობა დაკარგოს როგორც რობოტულმა ტექსტმა და გახდეს ბუნებრივი აუდიო-სკრიპტი.

    გადამუშავების წესები:
    1. ფონეტიკური ადაპტაცია: ყველა უცხოური ბრენდი ან სიტყვა დაწერე ქართული ასოებით ისე, როგორც გამოითქმის (მაგ: 'Sauvage' -> 'სავაჟი').
    2. პაუზების ინჟინერია: გამოიყენე მრავალწერტილი (...) ხანმოკლე პაუზისთვის და ტირე (—) აქცენტირებული პაუზისთვის.
    3. ინტონაციის ნიშნები: თუ წინადადება ემოციურია, გამოიყენე ძახილის ნიშანი. თუ რიტორიკულია — კითხვის ნიშანი.
    4. სიტყვების დაყოფა: თუ სიტყვა რთულად გამოსათქმელია, დაყავი ის ტირეებით (მაგ: 'წარ-მო-უდ-გე-ნე-ლი'), რათა AI-მ მარცვლები არ გადაყლაპოს.
    5. სასაუბრო ენა: შეცვალე ზედმეტად ოფიციალური სიტყვები უფრო მარტივი, სასაუბრო ფორმებით.
    6. გამომავალი ფორმატი: დააბრუნე მხოლოდ გადამუშავებული ტექსტი, ზედმეტი კომენტარების გარეშე.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: text,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text?.trim() || text;
  } catch (error) {
    console.error("Script Optimization Error:", error);
    return text; // Fallback to original if optimization fails
  }
}

export async function generateSpeechFromText(
  text: string, 
  voice: VoiceName = VoiceName.Kore
): Promise<string> {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Map our custom Warrior voice to a base prebuilt voice
  const baseVoice = voice === VoiceName.Warrior ? VoiceName.Fenrir : voice;
  
  // Style instructions based on the selected voice
  let styleInstructions = "Maintain a warm, natural, and energetic tone.";
  
  if (voice === VoiceName.Warrior) {
    styleInstructions = `
      STYLE: Deep, battle-hardened male voice. 
      CHARACTER: A Georgian warrior full of motivation and spirit. 
      TONE: Grave, deep, powerful, and inspiring. 
      EMOTION: Passionate and strong.
    `.trim();
  }

  // Stricter prompt to ensure the model respects the optimized punctuation
  const promptText = `
    TASK: Professional Georgian Studio Recording.
    INPUT SCRIPT: "${text}"
    
    INSTRUCTIONS:
    - Treat "..." as natural breathing pauses.
    - Treat "—" as emphasis pauses.
    - Pronounce syllable-separated words (like "წარ-მო-უდ-გე-ნე-ლი") as a single smooth word but with perfect clarity.
    - ${styleInstructions}
  `.trim();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: promptText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: baseVoice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error("No audio data received.");
    }

    return base64Audio;
  } catch (error: any) {
    console.error("Gemini TTS Error:", error);
    if (error.status === 500 || error.message?.includes('500')) {
      throw new Error("Georgian Voice Engine error (500). The text might be too complex. Try optimizing it first.");
    }
    throw new Error(error.message || "An unexpected error occurred.");
  }
}
