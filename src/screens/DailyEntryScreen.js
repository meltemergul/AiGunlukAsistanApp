// src/screens/DailyEntryScreen.js
import React, { useState, useContext } from 'react';
import { View, StatusBar } from 'react-native';
import {
    Text,
    TextInput,
    Button,
    Card,
    ActivityIndicator,
    Snackbar,
} from 'react-native-paper';
import { MoodContext } from '../context/MoodContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import LottieView from 'lottie-react-native';



export default function DailyEntryScreen() {
    const { state, analyzeAndAddEntry } = useContext(MoodContext);
    const [text, setText] = useState('');
    const [lastResult, setLastResult] = useState(null);
    const [snackbarVisible, setSnackbarVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // 🎨 Duygu durumuna göre arka plan rengi
    const getBackgroundColor = () => {
        if (!lastResult) return '#FFFFFF';

        switch (lastResult.sentiment) {
            case 'pozitif':
                return '#11b034ff'; // daha canlı yeşil
            case 'negatif':
                return '#d21e30ff'; // daha canlı kırmızı
            case 'nötr':
                return '#56aff8ff'; // daha canlı mavi
            default:
                return '#FFFFFF';
        }
    };

    const handleAnalyze = async () => {
        if (!text.trim()) {
            setErrorMessage('Lütfen önce bir cümle yaz.');
            setSnackbarVisible(true);
            return;
        }

        try {
            const entry = await analyzeAndAddEntry(text.trim());
            setLastResult(entry);
            setText('');
        } catch (e) {
            setErrorMessage('Analiz sırasında bir hata oluştu.');
            setSnackbarVisible(true);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: getBackgroundColor() }}>
            <StatusBar barStyle="dark-content" />

            <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}>
                <Text variant="headlineMedium" style={{ marginBottom: 16, fontWeight: 'bold' }}>
                    Merhaba, bugün nasılsın?
                </Text>

                <TextInput
                    mode="flat"
                    placeholder="Hislerini yaz.."
                    value={text}
                    onChangeText={setText}
                    multiline
                    style={{
                        marginBottom: 16,
                        minHeight: 100,
                        backgroundColor: '#e8e8e8ff',
                    }}
                />

                {state.loading ? (<ActivityIndicator animating={true} />) : (<Button mode="contained" onPress={handleAnalyze}> Analiz Et </Button>)}

                {lastResult && (
                    <Card style={{ marginTop: 24 }}>
                        <Card.Title titleVariant='titleLarge' title="Bugünki Analizin" style={{ fontWeight: 'bold', fontWeight: '' }} />
                        <Card.Content variant='titleLarge'>
                            <Text style={{ marginBottom: 8 }}>
                                <Text style={{ fontWeight: 'bold' }}>Duygu: </Text>
                                {lastResult.sentiment}
                            </Text>

                            <Text style={{ marginBottom: 8 }}>
                                <Text style={{ fontWeight: 'bold' }}>Özet: </Text>
                                {lastResult.summary}
                            </Text>

                            <Text >
                                <Text style={{ fontWeight: 'bold' }}>Öneri: </Text>
                                {lastResult.suggestion}
                            </Text>
                        </Card.Content>
                    </Card>
                )}

                <Snackbar
                    visible={snackbarVisible}
                    onDismiss={() => setSnackbarVisible(false)}
                    duration={3000}
                >
                    {errorMessage}
                </Snackbar>
            </View>
        </SafeAreaView>
    );
}  