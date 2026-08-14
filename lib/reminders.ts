import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const reminders = [
  { hour: 8, minute: 0, title: "早餐时间", body: "花一分钟记录早餐，让今天的营养进度更清晰。" },
  { hour: 12, minute: 15, title: "午餐时间", body: "记得把午餐加入食刻。" },
  { hour: 18, minute: 30, title: "晚餐时间", body: "今天的三大营养素还差多少？" },
];

export async function configureMealReminders(enabled: boolean) {
  if (Platform.OS === "web") throw new Error("本地提醒仅在 iPhone 或 iPad 上可用。");
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled) return;
  const existing = await Notifications.getPermissionsAsync();
  const permission = existing.status === "granted" ? existing : await Notifications.requestPermissionsAsync();
  if (permission.status !== "granted") throw new Error("未获得通知权限，请在系统设置中允许通知后再开启提醒。");
  await Promise.all(reminders.map((reminder) => Notifications.scheduleNotificationAsync({
    content: { title: reminder.title, body: reminder.body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: reminder.hour, minute: reminder.minute },
  })));
}

export async function cancelMealReminders() {
  if (Platform.OS !== "web") await Notifications.cancelAllScheduledNotificationsAsync();
}
