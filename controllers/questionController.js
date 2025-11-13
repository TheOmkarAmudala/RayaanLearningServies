import { poolPromise } from "../dbConfig.js";
import sql from "mssql";

// 📦 GET /api/questions/set?type=interactive_reading
export const getQuestionSet = async (req, res) => {
    try {
        const { type } = req.query;

        if (!type) {
            return res.status(400).json({ error: "question_type is required" });
        }

        const pool = await poolPromise;

        // 1️⃣ Fetch 4 random questions of specific type
        const questionQuery = `
            SELECT TOP 4 *
            FROM practice_questions
            WHERE question_type = @type
            ORDER BY NEWID();
        `;

        const questionResult = await pool
            .request()
            .input("type", sql.VarChar, type)
            .query(questionQuery);

        const questions = questionResult.recordset;

        if (questions.length === 0) {
            return res.status(404).json({ message: "No questions found for this type" });
        }

        // 2️⃣ Fetch options for each question
        const finalData = [];

        for (let q of questions) {
            const options = await pool
                .request()
                .input("qid", sql.Int, q.question_id)
                .query(`
                    SELECT option_id, option_text, is_correct, blank_number 
                    FROM question_options 
                    WHERE question_id = @qid
                `);

            finalData.push({
                ...q,
                options: options.recordset
            });
        }

        // 3️⃣ Send response
        return res.status(200).json({
            success: true,
            total: finalData.length,
            questions: finalData
        });

    } catch (err) {
        console.error("❌ Error in getQuestionSet:", err);
        res.status(500).json({ error: "Internal server error" });
    }
};


