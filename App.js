import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import Icon from '@react-native-vector-icons/material-design-icons';
import { MoodProvider } from './src/context/MoodContext';
import DailyEntryScreen from './src/screens/DailyEntryScreen';
import WeeklySummaryScreen from './src/screens/WeeklySummaryScreen';

const Tab = createBottomTabNavigator();

export default function App() {
    return (
        <MoodProvider>
            <PaperProvider
                settings={{
                    icon: (props) => <Icon {...props} />,
                }}

            >
                <NavigationContainer>
                    <Tab.Navigator
                        screenOptions={({ route }) => ({
                            headerShown: false,
                            tabBarIcon: ({ color, size }) => {
                                let iconName;
                                if (route.name === 'Analiz Et') {
                                    iconName = 'pencil';
                                } else if (route.name === 'Haftalık Özet') {
                                    iconName = 'chart-bar';
                                }

                                return <Icon name={iconName} size={size} color={color} />;
                            },
                            tabBarActiveTintColor: '#3e048fff',
                            tabBarInactiveTintColor: '#999',
                        })}
                    >
                        <Tab.Screen name="Analiz Et" component={DailyEntryScreen} />
                        <Tab.Screen name="Haftalık Özet" component={WeeklySummaryScreen} />
                    </Tab.Navigator>
                </NavigationContainer>
            </PaperProvider>
        </MoodProvider>
    );
}
