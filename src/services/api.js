import axios from 'axios';
import { HF_API_KEY } from './config';

const API_URL =
    'https://router.huggingface.co/hf-inference/models/cardiffnlp/twitter-roberta-base-sentiment-latest';
export const analyzeSentiment = async (text) => {
    if (!HF_API_KEY) {
        console.error("❌ HF_API_KEY bulunamadı!");
        return { label: 'Neutral', score: 0 };
    }

    try {
        const response = await axios.post(
            API_URL,
            { inputs: text },
            {
                headers: {
                    Authorization: `Bearer ${HF_API_KEY}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        const data = response.data;

        // Format A: [[{...}]]
        if (Array.isArray(data) && Array.isArray(data[0])) {
            const best = data[0].reduce((max, p) =>
                p.score > max.score ? p : max, data[0][0]
            );
            return { label: best.label, score: best.score };
        }

        // Format B: [{...}]
        if (Array.isArray(data) && data[0]?.label) {
            return { label: data[0].label, score: data[0].score };
        }

        return { label: 'Neutral', score: 0 };

    } catch (error) {
        console.error("HF Error:", error.response?.data || error.message);
        return { label: 'Neutral', score: 0 };
    }
};
