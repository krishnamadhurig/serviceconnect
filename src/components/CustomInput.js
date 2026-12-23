import {View, Text, TextInput, StyleSheet} from 'react-native';
import COLORS from '../constants/colors';

export default function CustomInput({
    label,
    value,
    onChangeText,
    placeholder,
    secureTextEntry=false,
    keyboardType='default'
}) {
    return(
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>

            <TextInput 
            style={styles.input}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={COLORS.textSecondary}
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
                />
            
        </View>


    )
}

const styles=StyleSheet.create({
    container:{
        marginBottom:16,
    },

    label:{
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 8,
    },
    input :{
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        color: COLORS.text,
        backgroundColor: COLORS.white
    },
})