import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '../../firebaseConfig';
import { useState, useEffect } from 'react';
import { Task } from '../types/task';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome6 } from '@expo/vector-icons';

const db = getDatabase(app);

// Kategorioiden taustavärit
const CARD_COLORS = [
  '#568091', '#6b94a6', '#617fab', '#5b90c2', '#7a9eb5',
];

///////////// Tehtäväkortti /////////////
const TaskCard = ({ item }: { item: Task }) => {
  const navigation = useNavigation<any>();

  const handleEdit = (task: Task) => {
    navigation.navigate('Muokkaa tehtävää', { task, from: 'Tasks' });
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handleEdit(item)}
      activeOpacity={0.75}
    >
      <Text style={styles.title}>{item.title}</Text>

      <View style={styles.rightSide}>
        <View style={styles.intervalBadge}>
          <FontAwesome6 name="rotate" size={11} color="#426f80" />
          <Text style={styles.intervalText}>
            {item.intervalDays === 0 ? 'Ei toistu' : `${item.intervalDays} pv`}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

/////////// Pääkomponentti /////////////
export default function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    onValue(ref(db, '/tasks'), (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setTasks(
          Object.entries(data).map(([key, value]) => ({
            id: key,
            ...(value as object),
          })) as Task[]
        );
      } else {
        setTasks([]);
      }
    });
  }, []);

  const categories = [...new Set(tasks.map((task) => task.category))];

  const sections = categories.map((category) => ({
    title: category,
    data: tasks.filter((task) => task.category === category),
  }));

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {sections.map((section, index) => (
        <View key={section.title} style={styles.sectionWrapper}>
          <Text style={styles.sectionHeader}>{section.title}</Text>
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: CARD_COLORS[index % CARD_COLORS.length] },
            ]}
          >
            {section.data.map((item) => (
              <TaskCard key={item.id} item={item} />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

////////// Tyylit //////////////
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f8',
  },
  contentContainer: {
    paddingHorizontal: 12,
    paddingTop: 18,
    paddingBottom: 100,
  },
  sectionWrapper: {
    marginBottom: 18,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 6,
    paddingLeft: 4,
    color: '#568091',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  sectionCard: {
    borderRadius: 12,
    padding: 8,
    gap: 8,
  },
  card: {
    borderRadius: 9,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#234754',
    flex: 1,
    paddingRight: 10,
  },
  rightSide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  intervalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 66,
    gap: 5,
    backgroundColor: 'rgba(86, 128, 145, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  intervalText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#325a6a',
  },
});