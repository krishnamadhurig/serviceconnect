import {View, Text, StyleSheet, Pressable} from 'react-native';
import COLORS from '../constants/colors';

export default function ServiceCategoryCard({
    title,
    icon,
    onPress
}) {
    return (
        <Pressable style={styles.card} onPress={onPress}>
            <Text style={styles.icon}>{icon}</Text>
            <Text style={styles.title}>
                {title}
            </Text>
        </Pressable>
    )
}

const styles=StyleSheet.create({
    card:{
        width: '47%',
        backgroundColor: COLORS.white,
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 15,
        borderWidth: 1,
        borderColor: COLORS.border
    },
    icon:{
        fontSize: 32,
        marginBottom: 10,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: COLORS.text,
    }
})