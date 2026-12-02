import * as Notifications from 'expo-notifications';
import { Task } from '../types/task';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const scheduleTaskReminders = async (tasks: Task[]) => {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return;

  // Perutaan vanhat ajastukset, jotta muokatut tai tehdyt tehtävät eivät hälytä turhaan
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Lasketaan tehtävien määrä per päivämäärä 
  const countsByDate: Record<string, number> = {};
  tasks.forEach((task) => {
    if (!task.isDone && task.nextDueDate) {
      countsByDate[task.nextDueDate] = (countsByDate[task.nextDueDate] || 0) + 1;
    }
  });

  const now = new Date();

  // Ajastetaan jokaiselle päivälle oma ilmoitus 
  for (const [dateStr, count] of Object.entries(countsByDate)) {
    const [year, month, day] = dateStr.split('-').map(Number);
    const triggerDate = new Date(year, month - 1, day, 14, 25, 0); // h, min, s

    // Ajastetaan vain tulevaisuudessa olevat hälytykset
    if (triggerDate > now) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Muista tehdä kotityöt!',
          body: `${count} tehtävää erääntyy tänään.`,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });
    }
  }
};
