import { StyleSheet, Text, View, SectionList, TouchableOpacity, Alert, Platform} from 'react-native';
import { Task } from '../types/task';
import { FontAwesome, FontAwesome6} from '@expo/vector-icons';
import { getDueInfo, markTaskAsDone } from '../utils/taskUtils';
import { useEffect, useState, } from 'react';
import { getDatabase, onValue, ref, update } from 'firebase/database';
import { app } from '../../firebaseConfig';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { scheduleTaskReminders } from '../utils/notificationUtils';

const db = getDatabase(app);

///////////// Tehtäväkortti /////////////
const TaskCard = ({ item }: { item: Task }) => {
  const due = getDueInfo(item.nextDueDate);
  const [isCompletedVisual, setIsCompletedVisual] = useState(false); // Tila värin vaihtamiseksi valmiiksi merkatessa

  // Tehtävän merkkaaminen valmiiksi
  const handleMarkDone = (task: Task) => {
    const updatedTask = markTaskAsDone(task);

    const confirmDone = () => {
      setIsCompletedVisual(true); // Muutetaan kortti heti vihreäksi
      setTimeout(() => {
        // Päivitetään nextDueDate ja lisätään lastDoneDate ja isDone
        update(ref(db, `/tasks/${task.id}`), {
          lastDoneDate: updatedTask.lastDoneDate,
          nextDueDate: updatedTask.nextDueDate,
          isDone: updatedTask.isDone,
        });
        setIsCompletedVisual(false);
      }, 1000); // Odotetaan hetki ennen tietokantapäivitystä
    };

    // Varmistus web
    if (Platform.OS === 'web') {
      if (window.confirm('Merkitse tehtävä valmiiksi?')) {
        confirmDone();
      }
      return;
    }

    // Varmistus mobiili
    Alert.alert('Merkitse tehtävä valmiiksi', 'Oletko varma?', [
      {
        text: 'Peruuta',
        style: 'cancel',
      },
      {
        text: 'OK',
        onPress: confirmDone,
      },
    ]);
  };

  // Tehtävän muokkaaminen
  const navigation = useNavigation<any>();
  const handleEdit = (task: Task) => {
    // Navigointi EditTaskScreenille 
    navigation.navigate('Muokkaa tehtävää', { task , from: 'Home'}); // vie mukanaan muokattavan tehtävän tiedot ja miltä sivulta siirrytään
  }

  // Vihreä väri kun tehtävä valmistuu / normaali eräpäivän väri
  const currentTopBg = isCompletedVisual ? '#317849' : due.topRowBackgroundColor;
  const currentCardBg = isCompletedVisual ? '#abd7b4' : due.cardBackgroundColor;
  const currentTextLight = isCompletedVisual ? '#ddf4e1' : due.textLight;
  const currentTextDark = isCompletedVisual ? '#325639' : due.textDark;
  const currentBorderColor = isCompletedVisual ? '#7ab488' : due.borderColor;
  

  return (
  <View style={[styles.card, { backgroundColor: due.cardBackgroundColor }]}>
    <View style={[styles.topRow, { backgroundColor: currentTopBg }]}>
      {/* Ylärivi: Kategoria ja deadline */}
      <View>
        <Text style={[styles.categoryText, { color: currentTextLight}]}>
          {item.category.toUpperCase()}
        </Text>
      </View>
      <View>
        <Text style={[styles.dueText, { color: currentTextLight }]}>
          {isCompletedVisual ? 'Valmis!' : due.label}
        </Text>
      </View>
    </View>
    <View style={[styles.bottomRow, { backgroundColor: currentCardBg }]}>
      {/* Alarivi: Tehtävän nimi ja ikonit */}
      <Text style={[styles.title, { color: currentTextDark }]}>{item.title}</Text>
      <TouchableOpacity style={[styles.iconButton, { borderLeftColor: currentBorderColor }]} onPress={() => handleEdit(item)}>
        <FontAwesome6 name="gear" size={20} color={currentTextDark} padding={4} />
      </TouchableOpacity>
      <TouchableOpacity style={[styles.iconButton, { borderLeftColor: currentBorderColor }]} onPress={() => (handleMarkDone(item), Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Warning
            ))}>
        <FontAwesome name="check" size={28} color={currentTextDark} />
      </TouchableOpacity>
    </View>
  </View>
  );
};

//////////// Pääkomponentti ////////////////
export default function HomeScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  
  // Haetaan tehtävät tietokannasta
  useEffect(() => {
    onValue(ref(db, '/tasks'), (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const allTasks = Object.entries(data).map(([key, value]) => ({ 
          id: key , 
          ...(value as object), 
        })) as Task[];
        // Suodatetaan valmiit pois listasta
        const activeTasks = allTasks.filter((task) => !task.isDone);
        setTasks(activeTasks);
        scheduleTaskReminders(activeTasks); // Muistutuksen päivittäminen
      } else {
        setTasks([]);
        scheduleTaskReminders([]); 
      }
    });
  }, []);

  // Järjestetään tehtävät seuraavan deadline-päivämäärän mukaan nousevaan järjestykseen
  const sortedData = tasks.sort((a, b) => 
    new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime()
  );

  // Ryhmitellään ja järjestetään data deadlinen mukaan
  const overdueTasks = sortedData.filter(task => getDueInfo(task.nextDueDate).status === 'overdue');
  const todayTasks = sortedData.filter(task => getDueInfo(task.nextDueDate).status === 'today');
  const tomorrowTasks = sortedData.filter(task => getDueInfo(task.nextDueDate).status === 'tomorrow');
  const futureTasks = sortedData.filter(task => getDueInfo(task.nextDueDate).status === 'future');

  // Luodaan SectionList-osiot 
  const sections = [
    { title: 'Myöhässä', data: overdueTasks },
    { title: 'Tänään', data: todayTasks },
    { title: 'Huomenna', data: tomorrowTasks },
    { title: 'Tulevat', data: futureTasks },
  ].filter(section => section.data.length > 0); // Näytetään vain osiot, joissa on tehtäviä

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        stickySectionHeadersEnabled={false}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <TaskCard item={item} />}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.sectionHeader}>{title}</Text>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

///////////// Tyylit /////////////
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f3f7',
    paddingHorizontal: 12,
  },
  sectionHeader: {
    marginTop: 18,
    marginLeft: 3,
    fontSize: 13,
    marginBottom: 2,
    fontWeight: 'bold',
    color: '#568091',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  card: {
    borderRadius: 8,
    marginVertical: 4,
  },
  topRow: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderTopEndRadius: 8,
    borderTopStartRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.8,
  },
  dueText: {
    fontSize: 12,
    fontWeight: 'semibold',
  },
  iconButton: {
    borderLeftWidth: 1,
    padding:10,
    opacity: 0.9,
    flexShrink: 0,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomEndRadius: 8,
    borderBottomStartRadius: 8,
    width: '100%',
  },
  title: {
    paddingHorizontal: 10,
    fontSize: 21,
    fontWeight: 'bold',
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },

});
