import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const evaluateAnswer = async (req, res) => {
    try {
        const { description, userInput } = req.body;

        if (!description || !userInput) {
            return res.status(400).json({ message: "description and userInput are required" });
        }

        const prompt = `
You are an English evaluator.

Your task is to compare the photo description with the user's answer and evaluate how well the user's answer matches the description.

Score the answer based on the following criteria:

1. Grammar — correctness of sentences, structure, tense usage, punctuation.
2. Vocabulary — clarity, variety, and appropriateness of words used.
3. Meaning & Relevance — how accurately the user’s answer reflects the meaning of the given description.
4. Description Comparison — how well the user’s answer matches, relates to, or represents the photo description.

Return ONLY pure JSON in this format:

{
  "score": <0-10 number>,
  "grammar_score": <0-10 number>,
  "vocabulary_score": <0-10 number>,
  "meaning_relevance_score": <0-10 number>,
  "description_comparison_score": <0-10 number>,
  "feedback": "<overall feedback>",
  "improvement": "<areas where the user should improve>"
}

Photo Description:
${description}

User Answer:
${userInput}

Evaluate the user's answer now and remember that you are directly speking with the studetn.. so behave as like a teacher having direct conversation.
`;

        // Use Gemini model
        const model = genAI.getGenerativeModel({
            model: "gemini-2.0-flash-lite"
        });

        const result = await model.generateContent(prompt);
        const text = result.response.text();

        // Extract JSON from model output
        const jsonMatch = text.match(/\{[\s\S]*\}/);

        let output;
        try {
            if (jsonMatch) {
                output = JSON.parse(jsonMatch[0]);
            } else {
                throw new Error("No JSON found in model output");
            }
        } catch (err) {
            console.error("JSON Parse Failed:", err);
            output = {
                score: 0,
                grammar_score: 0,
                vocabulary_score: 0,
                meaning_relevance_score: 0,
                description_comparison_score: 0,
                feedback: "Model returned invalid JSON.",
                improvement: ""
            };
        }

        return res.status(200).json(output);

    } catch (err) {
        console.error("Gemini LLM Error:", err);
        return res.status(500).json({ message: "LLM scoring failed" });
    }
};
