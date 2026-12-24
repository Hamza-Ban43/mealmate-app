import { PeopleService } from './people.service';
import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  Firestore,
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
} from '@angular/fire/firestore';

import { INITIAL_NOTIFICATIONS, DEMO_NOTIFICATIONS } from '../data/seed-data';
import { NotificationItem } from '../models/mealmate.models';
import { AuthService } from './auth.service';

export interface NewNotification {
  message: string;
  tag: NotificationItem['tag'];
  targetRoute: string;
  previewRecipeId?: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly people = inject(PeopleService);
  private readonly auth = inject(AuthService);
  private readonly firestore = inject(Firestore);

  
  readonly notifications = signal<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  readonly unreadCount = computed(
    () => this.notifications().filter((n) => n.unread).length,
  );

  readonly todayNotifications = computed(() =>
    this.notifications().filter((n) => n.group === 'TODAY'),
  );

  readonly earlierNotifications = computed(() =>
    this.notifications().filter((n) => n.group === 'EARLIER'),
  );

  constructor() {
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    effect((onCleanup) => {
      const uid = this.auth.uid();
      const demo = this.auth.isDemo();

      if (!uid || !isBrowser) {
        this.notifications.set(demo ? DEMO_NOTIFICATIONS.map((n) => ({ ...n })) : INITIAL_NOTIFICATIONS);
        return;
      }

      this.notifications.set([]);

      const stop = onSnapshot(
        collection(this.firestore, 'users', uid, 'notifications'),
        (snapshot) => {
          const list = snapshot.docs
            .map((d) => ({ id: d.id, ...(d.data() as any) }))
            .sort((a, b) => b.createdAt - a.createdAt)
            .map((n) => this.toItem(n));
          this.notifications.set(list);
          void this.refreshAvatars(snapshot.docs.map((d) => d.data()['actorId'] as string));
        },
        (error) => console.error('Notifications:', error),
      );

      onCleanup(() => stop());
    });
  }

  private async refreshAvatars(ids: string[]): Promise<void> {
    const people = await Promise.all([...new Set(ids)].map((id) => this.people.get(id)));
    this.notifications.update((list) =>
      list.map((n) => {
        const actor = people.find((p) => p.id === (n as { actorId?: string }).actorId);
        return actor ? { ...n, avatar: actor.avatar } : n;
      }),
    );
  }

  
  send(toUid: string, key: string, data: NewNotification): void {
    const me = this.auth.uid();
    if (!me) return;

    const notification = {
      ...data,
      actorId: me,
      avatar: this.auth.user().avatar,
      createdAt: Date.now(),
      unread: true,
    };

    
    setDoc(doc(this.firestore, 'users', toUid, 'notifications', key), notification).catch(
      (error) => console.warn('Notification not sent:', error.code),
    );
  }

  markAllRead(): void {
    for (const n of this.notifications().filter((item) => item.unread)) {
      this.markRead(n.id);
    }
  }

  markRead(id: string): void {
    const uid = this.auth.uid();
    this.notifications.update((list) =>
      list.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    );

    if (uid) {
      updateDoc(doc(this.firestore, 'users', uid, 'notifications', id), { unread: false }).catch(
        (error) => console.error(error),
      );
    }
  }

  private toItem(n: any): NotificationItem {
    const date = new Date(n.createdAt);
    const isToday = date.toDateString() === new Date().toDateString();

    return {
      ...n,
      group: isToday ? 'TODAY' : 'EARLIER',
      timeLabel: isToday
        ? date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
        : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    };
  }
}
