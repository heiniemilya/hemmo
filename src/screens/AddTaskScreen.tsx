import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, Platform, Switch } from 'react-native';
import { useState } from 'react';
import { app } from '../../firebaseConfig';
import { getDatabase, ref, push } from 'firebase/database';
import DateTimePicker from '@react-native-community/datetimepicker';
import { TimeUnit, TimeUnits, toIntervalDays } from '../utils/taskUtils';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getSuggestedTask } from '../utils/taskSuggestionUtils';

const db = getDatabase(app);

//////////// Pääkomponentti //////////////
export default function AddTaskScreen() { 
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { from } = route.params || {};

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [nextDueDate, setNextDueDate] = useState<Date>(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [isRepeating, setIsRepeating] = useState(true);
  const [intervalNum, setIntervalNum] = useState('1'); // Syötettävä numero
  const [timeUnit, setTimeUnit] = useState<TimeUnit>('days');
  const [isLoadingIdea, setIsLoadingIdea] = useState(false);

  ////////// Ehdotuksen haku REST APIsta ////////////
  const handleSuggestTask = async () => {
    setIsLoadingIdea(true);
    const suggestion = await getSuggestedTask();
    setTitle(suggestion);
    setIsLoadingIdea(false);
  };

  ////////// Tehtävän tallennus ////////////
  const handleSave = () => {
    const num = parseInt(intervalNum); // merkkijono luvuksi 
    const days = isRepeating ? toIntervalDays(num, timeUnit) : 0; // Syötetyn numeron muuttaminen päiviksi jos tehtävä on toistuva

    // Syötettyjen tietojen tarkistus
    // Otsikko puuttuu
    if (!title.trim()) {
      Alert.alert('Otsikko puuttuu', 'Lisää otsikko');
      return;
    }
    // Päivämäärä on menneisyydessä
    const today = new Date(); // Tämä päivä
    today.setHours(0, 0, 0, 0); // Ajan poistaminen
    if (nextDueDate < today) { // Syötetyn päivämäärän vertaus tähän päivään 
      Alert.alert('Eräpäivä on menneisyydessä', 'Muokkaa eräpäivää');
      return;
    }

    // Tallennettava tehtävä
    const taskToSave = {
      title: title.trim(),
      category: category.trim() || 'Yleinen',
      intervalDays: days,
      nextDueDate: nextDueDate.toISOString().split('T')[0],
      timeUnit,
      intervalNum,
      isRepeating
    };

    // Tietojen vienti tietokantaan
    push(ref(db, '/tasks'), taskToSave);
    
    // Lomakkeen tyhjennys
    setTitle('');
    setCategory('');
    setNextDueDate(new Date());
    setIsRepeating(true);
    setIntervalNum('1');
    setTimeUnit('days');

    // Ilmoitus tallentamisen onnistumisesta
    if (Platform.OS === 'web') {
      window.alert('Tehtävä lisätty');
      navigation.navigate(from || 'Home');
    } else {
      Alert.alert('Valmis', 'Tehtävä lisätty', [
        {
          text: 'OK',
          onPress: () => navigation.navigate(from || 'Home'),
        },
      ]);
    }
  }

  ////// Peruutus ////////
  const handleCancel = () => {
    //lomakkeen tyhjennys
    setTitle('');
    setCategory('');
    setNextDueDate(new Date());
    setIsRepeating(true);
    setIntervalNum('1');
    setTimeUnit('days');
    // siirtyminen edelliselle sivulle
    navigation.navigate(from || 'Home');
  }

  return (
    // Lomake
    <View style={styles.container}>

      {/* Tehtävä ja ehdotusnappi */}
      <View style={styles.titleHeaderRow}>
        <Text style={[styles.label, { marginBottom: 0 }]}>Tehtävän nimi *</Text>
        <TouchableOpacity onPress={handleSuggestTask} disabled={isLoadingIdea}>
          <Text style={styles.suggestText}>
            {isLoadingIdea ? 'Haetaan ideaa...' : '✨ Ehdota tehtävää'}
          </Text>
        </TouchableOpacity>
      </View>
      <TextInput
        style={styles.input}
        placeholder="Esim. imurointi"
        value={title}
        onChangeText={text => setTitle(text)}
      />

      {/* Kohde */}
      <Text style={styles.label}>Kohde / Huone</Text>
      <TextInput
        style={styles.input}
        placeholder="Esim. Keittiö"
        value={category}
        onChangeText={text => setCategory(text) }
      />

      {/* Päivämäärä */}
      <Text style={styles.label}>Seuraava eräpäivä *</Text>
      {/* Kalenteri web */}
      {Platform.OS === 'web' ? (
        <input
          type="date"
          value={nextDueDate.toISOString().split('T')[0]}
          onChange={(e) => {
            if (e.target.value) {
              setNextDueDate(new Date(e.target.value));
            }
          }}
          style={{
            height: 40,
            borderRadius: 8,
            border: '1px solid #ccc',
            padding: '0 12px',
            fontSize: 14,
            marginBottom: 10,
            backgroundColor: '#fff',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
          }}
        />
      ) : (
        <>
          {/* Kalenteri mobiili */}
          <TouchableOpacity style={styles.dateButton} onPress={() => setShowPicker(true)}>
            <Text style={styles.dateButtonText}>
              {nextDueDate.toLocaleDateString('fi-FI')}
            </Text>
          </TouchableOpacity>
          {showPicker && (
            <DateTimePicker
              value={nextDueDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onValueChange={(event, selectedDate) => {
                if (Platform.OS === 'android') setShowPicker(false);
                if (selectedDate) {
                  setNextDueDate(selectedDate);
                  if (Platform.OS === 'ios') setShowPicker(false);
                }
              }}
              onDismiss={() => setShowPicker(false)}
            />
          )}
        </>
      )}

      {/* Toistuvuus */}
      <View style={{marginBottom: 10}}>
        <View style={styles.switchRow}>
          <Text style={styles.label}>Toistuva tehtävä</Text>
          {/* On/off nappi */}
          <Switch
            value={isRepeating}
            onValueChange={setIsRepeating}
            trackColor={{ false: '#cbcbcb', true: '#8fadb9' }}
            thumbColor={isRepeating ? '#426f80' : '#858585'}
            style={{marginBottom: 5}}
          />
        </View>
        {isRepeating && (
          <View style={styles.unitRow}>
            {/* Määrä */}
            <TextInput
              style={styles.numberInput}
              keyboardType="number-pad"
              value={intervalNum}
              onChangeText={setIntervalNum}
              maxLength={3}
            />
            {/* Aikayksikkö */}
            {TimeUnits.map((unit) => {
              const isSelected = timeUnit === unit.key; // onko nappi valittu
              return (
                <TouchableOpacity style={[styles.unitBtn, isSelected && {backgroundColor: '#426f80'}]}
                  key={unit.key} onPress={() => setTimeUnit(unit.key)}
                >
                  <Text style={[styles.unitBtnText, isSelected && {color: 'white'}]}>
                    {unit.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
            <Text style={styles.text}>välein</Text>
          </View>
        )}
      </View>

      {/* Painikkeet */}
      <View style={styles.buttonRow}>
        <TouchableOpacity style={[styles.button, {borderWidth: 1,  borderColor: '#426f80' }]} onPress={handleCancel}>
          <Text style={{color: '#375a67'}}>Peruuta</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, {backgroundColor: '#426f80'}]} onPress={handleSave}>
          <Text style={{color: 'white'}}>Lisää tehtävä</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/////////// Tyylit //////////////
const styles = StyleSheet.create({
   container: {
    flex: 1,
    backgroundColor: '#f2f3f7',
    paddingHorizontal: 10,
    paddingVertical: 20,
  },
  titleHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
 suggestText: {
    fontSize: Platform.OS === 'web' ? 15 : 13,
    fontWeight: 'bold',
    color: '#426f80',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 6,
    color: '#333',
  },
  input: {
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: '#fff',
    marginBottom: 10,
    paddingHorizontal: 12,
  },
  dateButton: {
    height: 40,
    justifyContent: 'center',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: '#fff',
    marginBottom: 5,
    paddingHorizontal: 12,
  },
  dateButtonText: {
    fontSize: 15,
    color: '#333',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        gap: 12,
        marginTop: 20,
        marginBottom: 20,
      },
      web: {
        gap: 12,
        marginTop: 20,
        marginBottom: 20,
      },
    }), 
  },
  unitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  numberInput: {
    width: 50,
    height: 40,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 16,
  },
  unitBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#d2d2d2',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  unitBtnText: {
    color: '#333',
    fontSize: 15,
    fontWeight: 'bold',
  },
  text: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
  button: {
    flex: 1,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  buttonRow: {
    marginTop: 10,
    flexDirection: 'row',
    gap: 8,
  }
});