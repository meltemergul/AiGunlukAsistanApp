// src/screens/WeeklySummaryScreen.js
import React, { useContext, useMemo, useState } from 'react';
import { ScrollView, View, Dimensions, StatusBar, StyleSheet } from 'react-native';
import {
    Text,
    Card,
    Divider,
    Chip,
    ActivityIndicator,
} from 'react-native-paper';
import { BarChart } from 'react-native-chart-kit';
import { MoodContext } from '../context/MoodContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const screenWidth = Dimensions.get('window').width;

export default function WeeklySummaryScreen() {
    const { state } = useContext(MoodContext);
    const { entries, loading } = state;
    const [dateFilter, setDateFilter] = useState('7gün');
    const [sentimentFilter, setSentimentFilter] = useState('hepsi');

    const getSentimentEmoji = (s) => {
        switch (s) {
            case 'pozitif':
                return '😊';
            case 'negatif':
                return '😔';
            case 'nötr':
            default:
                return '😐';
        }
    };

    const getSentimentColor = (s) => {
        switch (s) {
            case 'pozitif':
                return '#C8E6C9';
            case 'negatif':
                return '#FFCDD2';
            case 'nötr':
            default:
                return '#E0E0E0';
        }
    };

    const {
        filteredEntries,
        total,
        positiveCount,
        negativeCount,
        neutralCount,
    } = useMemo(() => {
        const now = new Date();

        let filteredByDate = entries;

        if (dateFilter === '7gün') {
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(now.getDate() - 7);
            filteredByDate = entries.filter((e) => {
                if (!e.date) return false;
                const d = new Date(e.date);
                return d >= sevenDaysAgo && d <= now;
            });
        } else if (dateFilter === 'ay') {
            const currentMonth = now.getMonth();
            const currentYear = now.getFullYear();
            filteredByDate = entries.filter((e) => {
                if (!e.date) return false;
                const d = new Date(e.date);
                return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
            });
        }

        // Duygu filtresi
        let finalList = filteredByDate;
        if (sentimentFilter !== 'hepsi') {
            finalList = filteredByDate.filter((e) => e.sentiment === sentimentFilter);
        }

        const total = finalList.length;
        const positiveCount = finalList.filter((e) => e.sentiment === 'pozitif').length;
        const negativeCount = finalList.filter((e) => e.sentiment === 'negatif').length;
        const neutralCount = finalList.filter((e) => e.sentiment === 'nötr').length;

        return {
            filteredEntries: finalList,
            total,
            positiveCount,
            negativeCount,
            neutralCount,
        };
    }, [entries, dateFilter, sentimentFilter]);

    if (loading) {
        return (
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <StatusBar barStyle="dark-content" />
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator animating={true} />
                    <Text style={{ marginTop: 8 }}>Veriler yükleniyor...</Text>
                </View>
            </SafeAreaView>
        );
    }

    // 🔹 Grafik verisi
    const chartData = {
        labels: ['Pozitif', 'Nötr', 'Negatif'],
        datasets: [
            {
                data: [positiveCount, neutralCount, negativeCount],
            },
        ],
    };

    return (
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
            <StatusBar barStyle="dark-content" />
            <ScrollView
                style={{ flex: 1, paddingHorizontal: 16, paddingTop: 8 }}
                contentContainerStyle={{ paddingBottom: 0 }}
            >
                <Text variant="headlineMedium" style={{ marginBottom: 8, color: '#3e048fff', fontWeight: 'bold' }}>
                    Özet & Geçmiş
                </Text>
                <Card style={{ marginBottom: 16 }}>

                    <Card.Content>

                        <Text variant="titleSmall" style={{ marginBottom: 8, opacity: 0.7 }}>
                            Tarih
                        </Text>
                        <View style={{ flexDirection: 'row', marginBottom: 12, flexWrap: 'wrap' }}>
                            <Chip
                                mode="flat"
                                selected={dateFilter === '7gün'}
                                onPress={() => setDateFilter('7gün')}
                                style={[
                                    styles.chip,
                                    dateFilter === '7gün' && styles.chipActiveDate,
                                ]}
                                textStyle={dateFilter === '7gün' && styles.chipTextActive}
                                compact
                            >
                                Son 7 Gün
                            </Chip>

                            <Chip
                                mode="flat"
                                selected={dateFilter === 'ay'}
                                onPress={() => setDateFilter('ay')}
                                style={[
                                    styles.chip,
                                    dateFilter === 'ay' && styles.chipActiveDate,
                                ]}
                                textStyle={dateFilter === 'ay' && styles.chipTextActive}
                                compact
                            >
                                Bu Ay
                            </Chip>

                            <Chip
                                mode="flat"
                                selected={dateFilter === 'tümü'}
                                onPress={() => setDateFilter('tümü')}
                                style={[
                                    styles.chip,
                                    dateFilter === 'tümü' && styles.chipActiveDate,
                                ]}
                                textStyle={dateFilter === 'tümü' && styles.chipTextActive}
                                compact
                            >
                                Tümü
                            </Chip>
                        </View>


                        <Text variant="titleSmall" style={{ marginBottom: 8, opacity: 0.7 }}>
                            Duygu
                        </Text>
                        <View style={{ flexDirection: 'row', marginBottom: 4, flexWrap: 'wrap' }}>
                            <Chip
                                mode="flat"
                                selected={sentimentFilter === 'hepsi'}
                                onPress={() => setSentimentFilter('hepsi')}
                                style={[
                                    styles.chip,
                                    sentimentFilter === 'hepsi' && styles.chipActiveAll,
                                ]}
                                textStyle={sentimentFilter === 'hepsi' && styles.chipTextActive}
                                compact
                            >
                                Hepsi
                            </Chip>

                            <Chip
                                mode="flat"
                                selected={sentimentFilter === 'pozitif'}
                                onPress={() => setSentimentFilter('pozitif')}
                                style={[
                                    styles.chip,
                                    sentimentFilter === 'pozitif' && styles.chipActivePositive,
                                ]}
                                textStyle={sentimentFilter === 'pozitif' && styles.chipTextActive}
                                compact
                            >
                                😊 Pozitif
                            </Chip>

                            <Chip
                                mode="flat"
                                selected={sentimentFilter === 'nötr'}
                                onPress={() => setSentimentFilter('nötr')}
                                style={[
                                    styles.chip,
                                    sentimentFilter === 'nötr' && styles.chipActiveNeutral,
                                ]}
                                textStyle={sentimentFilter === 'nötr' && styles.chipTextActive}
                                compact
                            >
                                😐 Nötr
                            </Chip>

                            <Chip
                                mode="flat"
                                selected={sentimentFilter === 'negatif'}
                                onPress={() => setSentimentFilter('negatif')}
                                style={[
                                    styles.chip,
                                    sentimentFilter === 'negatif' && styles.chipActiveNegative,
                                ]}
                                textStyle={sentimentFilter === 'negatif' && styles.chipTextActive}
                                compact
                            >
                                😔 Negatif
                            </Chip>
                        </View>
                    </Card.Content>
                </Card>


                <Card style={{ marginBottom: 16 }}>
                    <Card.Title title="Genel Durum" titleStyle={{ color: '#3e048fff', fontWeight: 'bold' }} />
                    <Card.Content>
                        <Text style={{ marginBottom: 4 }}>
                            Seçilen filtrelere göre toplam kayıt:{' '}
                            <Text style={{ fontWeight: 'bold' }}>{total}</Text>
                        </Text>
                        <Text style={{ marginBottom: 4 }}>
                            Pozitif:{' '}
                            <Text style={{ fontWeight: 'bold' }}>{positiveCount}</Text>
                        </Text>
                        <Text style={{ marginBottom: 4 }}>
                            Nötr:{' '}
                            <Text style={{ fontWeight: 'bold' }}>{neutralCount}</Text>
                        </Text>
                        <Text>
                            Negatif:{' '}
                            <Text style={{ fontWeight: 'bold' }}>{negativeCount}</Text>
                        </Text>
                    </Card.Content>
                </Card>


                <Card style={{ marginBottom: 16 }}>
                    <Card.Title title="Duygu Grafiği" titleStyle={{ color: '#3e048fff', fontWeight: 'bold' }} />
                    <Card.Content>
                        <BarChart
                            data={chartData}
                            width={screenWidth - 64}
                            height={220}
                            fromZero
                            showValuesOnTopOfBars
                            chartConfig={{
                                backgroundGradientFrom: '#ffffffff',
                                backgroundGradientTo: '#ffffff',
                                decimalPlaces: 0,
                                color: (opacity = 1) => `rgba(106, 0, 255, ${opacity})`,
                                labelColor: (opacity = 1) =>
                                    `rgba(0, 0, 0, ${opacity})`,
                            }}
                            style={{ marginVertical: 8 }}
                        />
                    </Card.Content>
                </Card>
                <Divider />


                <Text
                    variant="titleMedium"
                    style={{
                        marginVertical: 16, color
                            : '#3e048fff', fontWeight: 'bold'
                    }}
                >
                    Geçmiş Kayıtlar
                </Text>

                {filteredEntries.length === 0 ? (
                    <Text>
                        Seçili filtrelere göre kayıt bulunamadı. Tarih veya duygu filtresini
                        değiştirebilirsin.
                    </Text>
                ) : (
                    filteredEntries.map((entry) => {
                        const dateObj = new Date(entry.date);
                        const dateStr = dateObj.toLocaleDateString('tr-TR', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                        });

                        const emoji = getSentimentEmoji(entry.sentiment);
                        const color = getSentimentColor(entry.sentiment);

                        return (
                            <Card
                                key={entry.id}
                                style={{
                                    marginBottom: 12,
                                    borderLeftWidth: 5,
                                    borderLeftColor: color,
                                }}
                            >
                                <Card.Title
                                    title={`${emoji} ${dateStr}`}
                                    subtitle={`Duygu: ${entry.sentiment}`}
                                    subtitleStyle={{ color: '#523800ff', fontWeight: 'bold' }}
                                />
                                <Card.Content>
                                    <Text style={{ marginBottom: 4 }}>
                                        <Text style={{ fontWeight: 'bold' }}>Yazılan: </Text>
                                        {entry.text}
                                    </Text>
                                    <Text style={{ marginBottom: 4 }}>
                                        <Text style={{ fontWeight: 'bold' }}>Özet: </Text>
                                        {entry.summary}
                                    </Text>
                                    <Text>
                                        <Text style={{ fontWeight: 'bold' }}>Öneri: </Text>
                                        {entry.suggestion}
                                    </Text>
                                </Card.Content>
                            </Card>
                        );
                    })
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
const styles = StyleSheet.create({
    chip: {
        marginRight: 8,
        marginBottom: 8,
        borderRadius: 16,
    },
    chipTextActive: {
        fontWeight: '600',
    },
    chipActiveDate: {
        backgroundColor: '#E3F2FD',
        borderColor: '#1976D2',
    },
    chipActiveAll: {
        backgroundColor: '#ECEFF1',
        borderColor: '#455A64',
    },
    chipActivePositive: {
        backgroundColor: '#C8E6C9',
        borderColor: '#388E3C',
    },
    chipActiveNeutral: {
        backgroundColor: '#E0E0E0',
        borderColor: '#616161',
    },
    chipActiveNegative: {
        backgroundColor: '#FFCDD2',
        borderColor: '#D32F2F',
    },
});
