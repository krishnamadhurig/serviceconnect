import { Pressable, Text, StyleSheet } from "react-native";
import COLORS from "../constants/colors";

export default function CustomButton({title, onPress, disabled=false}) {
    return (
        <Pressable
        style={[styles.button, disabled && styles.disabled]}
        onPress={onPress}
        disabled={disabled}
        >
            <Text style={styles.buttonText}>{title}</Text>
        </Pressable>
    )
}

const styles=StyleSheet.create({
    button:{
        backgroundColor:COLORS.primary,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText:{
        color:COLORS.white,
        fontSize: 16,
        fontWeight: 'bold'
    },
    disabled: {
        opacity: 0.5,
    }
})