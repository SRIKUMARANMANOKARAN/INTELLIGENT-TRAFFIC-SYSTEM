
import { GoogleGenAI, Type } from "@google/genai";
import { SensorData, AIResponse, SignalPhase } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = 'gemini-2.5-flash';

export const getOptimalTimings = async (
  sensorData: SensorData,
  currentPhase: SignalPhase
): Promise<AIResponse | null> => {
  const prompt = `
    You are an advanced AI traffic control system for a four-way intersection.
    Your primary goals are to minimize vehicle wait times and ensure pedestrian safety. Pedestrian safety is the highest priority.
    
    Current State:
    - The current signal phase is: ${currentPhase}
    - Sensor Data: ${JSON.stringify(sensorData)}

    Task:
    Based on the current state and sensor data, determine the next optimal signal phase and its duration in seconds.
    - The available phases are: "${SignalPhase.NS_GREEN}", "${SignalPhase.EW_GREEN}", "${SignalPhase.ALL_RED}".
    - Green light ("${SignalPhase.NS_GREEN}", "${SignalPhase.EW_GREEN}") duration should be 10 seconds. You may adjust slightly based on heavy traffic in one direction.
    - If pedestrians are waiting (${sensorData.pedestrians > 0}), you MUST prioritize an "${SignalPhase.ALL_RED}" phase for them to cross safely. The duration for this pedestrian crossing phase must be 20 seconds.
    - If no pedestrians are waiting, a brief "${SignalPhase.ALL_RED}" phase of 3 seconds should be used for transition between green lights.
    - A yellow light phase (10 seconds) is automatically handled by the system after a green light, so you do not need to select a yellow phase.
    - Provide a brief justification for your decision.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nextPhase: {
              type: Type.STRING,
              description: `The next optimal signal phase. Must be one of: ${SignalPhase.NS_GREEN}, ${SignalPhase.EW_GREEN}, ${SignalPhase.ALL_RED}.`
            },
            duration: {
              type: Type.NUMBER,
              description: 'The duration for the next phase in seconds.'
            },
            reason: {
              type: Type.STRING,
              description: 'A brief justification for the decision.'
            }
          },
          required: ['nextPhase', 'duration', 'reason']
        },
        temperature: 0.5,
      },
    });

    const jsonText = response.text.trim();
    const parsedResponse = JSON.parse(jsonText) as AIResponse;
    
    // Validate the phase returned by the AI
    const validPhases: string[] = [SignalPhase.NS_GREEN, SignalPhase.EW_GREEN, SignalPhase.ALL_RED];
    if (validPhases.includes(parsedResponse.nextPhase)) {
      return parsedResponse;
    } else {
      console.error("AI returned an invalid phase:", parsedResponse.nextPhase);
      return null;
    }

  } catch (error) {
    console.error('Error fetching optimal timings from Gemini API:', error);
    return null;
  }
};
