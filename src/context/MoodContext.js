// src/context/MoodContext.js
import React, { createContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HF_API_KEY } from '../config';
export const MoodContext = createContext();

const HUGGING_FACE_API_KEY = HF_API_KEY;

// ✅ Cardiffnlp twitter-roberta-base-sentiment-latest endpoint
const HF_API_URL =
    'https://router.huggingface.co/hf-inference/models/cardiffnlp/twitter-roberta-base-sentiment-latest';

const initialState = {
    entries: [],
    loading: false,
};

function moodReducer(state, action) {
    switch (action.type) {
        case 'SET_LOADING':
            return { ...state, loading: action.payload };
        case 'SET_ENTRIES':
            return { ...state, entries: action.payload };
        case 'ADD_ENTRY':
            return { ...state, entries: [action.payload, ...state.entries] };
        default:
            return state;
    }
}

export function MoodProvider({ children }) {
    const [state, dispatch] = useReducer(moodReducer, initialState);

    useEffect(() => {
        const loadEntries = async () => {
            dispatch({ type: 'SET_LOADING', payload: true });
            try {
                const stored = await AsyncStorage.getItem('mood_entries');
                if (stored) {
                    dispatch({ type: 'SET_ENTRIES', payload: JSON.parse(stored) });
                }
            } catch (e) {
                console.log('AsyncStorage load error:', e);
            } finally {
                dispatch({ type: 'SET_LOADING', payload: false });
            }
        };
        loadEntries();
    }, []);

    const translateTextToEnglish = async (text) => {
        const translateURL =
            "https://router.huggingface.co/hf-inference/models/Helsinki-NLP/opus-mt-tr-en";

        const res = await fetch(translateURL, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${HUGGING_FACE_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ inputs: text }),
        });

        if (!res.ok) {
            const raw = await res.text();
            console.log("Translate error:", raw);
            throw new Error("Çeviri yapılamadı");
        }

        const data = await res.json();

        // Dönüş formatı: [{ translation_text: "..." }]
        return data?.[0]?.translation_text || text;
    };

    const analyzeAndAddEntry = async (text) => {
        dispatch({ type: "SET_LOADING", payload: true });

        try {
            if (!text || !text.trim()) throw new Error("Metin boş olamaz");
            if (!HUGGING_FACE_API_KEY) throw new Error("HF API key tanımlı değil");

            const translatedText = await translateTextToEnglish(text);
            console.log("Translated:", translatedText);


            const response = await fetch(HF_API_URL, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${HUGGING_FACE_API_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ inputs: translatedText }),
            });

            if (!response.ok) {
                const rawErr = await response.text();
                console.log("HF error:", response.status, rawErr);
                throw new Error(`HF error: ${response.status}`);
            }

            const data = await response.json();
            console.log("HF response:", data);

            let predictions = null;
            if (Array.isArray(data) && data.length > 0) {
                predictions = Array.isArray(data[0]) ? data[0] : data;
            }

            let bestLabel = null;
            if (predictions?.length > 0) {
                const best = predictions.reduce((max, p) =>
                    p.score > max.score ? p : max
                );
                bestLabel = best.label;
            }


            let sentiment = "nötr";
            if (bestLabel === "positive") sentiment = "pozitif";
            if (bestLabel === "negative") sentiment = "negatif";

            let summary = "";
            let suggestion = "";

            if (sentiment === "pozitif") {
                summary = "Bugün genel olarak olumlu hissediyorsun.";
                suggestion = "Bu enerjiyi sevdiğin bir aktiviteyle pekiştirebilirsin.";
            } else if (sentiment === "negatif") {
                summary = "Duyguların biraz zorlayıcı olabilir.";
                suggestion = "Küçük bir mola veya sevdiğin bir şey sana iyi gelebilir.";
            } else {
                summary = "Duyguların dengeli ya da karışık görünüyor.";
                suggestion = "Kısa yürüyüşler veya nefes egzersizleri ekleyebilirsin.";
            }

            const newEntry = {
                id: Date.now().toString(),
                text,
                translatedText,
                date: new Date().toISOString(),
                sentiment,
                summary,
                suggestion,
            };

            const stored = await AsyncStorage.getItem("mood_entries");
            const prevEntries = stored ? JSON.parse(stored) : state.entries || [];
            const newList = [newEntry, ...prevEntries];

            dispatch({ type: "SET_ENTRIES", payload: newList });
            await AsyncStorage.setItem("mood_entries", JSON.stringify(newList));

            return newEntry;
        } catch (e) {
            console.log("analyzeAndAddEntry error:", e);
            throw e;
        } finally {
            dispatch({ type: "SET_LOADING", payload: false });
        }
    };


    return (
        <MoodContext.Provider value={{ state, analyzeAndAddEntry }}>
            {children}
        </MoodContext.Provider>
    );
}
