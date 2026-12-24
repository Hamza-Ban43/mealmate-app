import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Firestore, doc, onSnapshot, setDoc } from '@angular/fire/firestore';

import { INITIAL_PLANNER_SLOTS, DEMO_PLANNER_SLOTS, PLANNER_DAYS } from '../data/seed-data';
import {
  GroceryAisle,
  MealType,
  PlannerSlot,
  Recipe,
  ShoppingItem,
} from '../models/mealmate.models';
import { AuthService } from './auth.service';
import { RecipeService } from './recipe.service';
import { reportError } from './report-error';


const EMPTY_SLOTS: PlannerSlot[] = INITIAL_PLANNER_SLOTS.map((s) => ({ ...s, recipeId: null }));

function itemId(ingredientName: string): string {
  return 'ing:' + ingredientName.trim().toLowerCase();
}

@Injectable({ providedIn: 'root' })
export class PlannerService {
  private readonly auth = inject(AuthService);
  private readonly firestore = inject(Firestore);
  private readonly recipeService = inject(RecipeService);

  readonly days = PLANNER_DAYS;
  readonly slots = signal<PlannerSlot[]>(INITIAL_PLANNER_SLOTS);

  readonly customItems = signal<ShoppingItem[]>([]);
  readonly checkedIds = signal<string[]>([]);
  readonly removedIds = signal<string[]>([]);
  readonly lastAddedCustomBanner = signal<string>('');

  
  private plannerLoaded = true;
  private shoppingLoaded = true;

  
  private readonly plannedItems = computed<ShoppingItem[]>(() => {
    const items = new Map<string, { item: ShoppingItem; quantities: string[] }>();

    for (const slot of this.slots()) {
      if (!slot.recipeId) continue;
      const recipe = this.recipeService.getById(slot.recipeId);

      for (const ing of recipe?.ingredients ?? []) {
        const id = itemId(ing.name);
        const entry = items.get(id);

        if (entry) {
          entry.quantities.push(ing.quantity);
        } else {
          items.set(id, {
            item: {
              id,
              name: ing.name,
              quantity: '',
              aisle: ing.aisle ?? 'Produce',
              checked: false,
            },
            quantities: [ing.quantity],
          });
        }
      }
    }

    return [...items.values()].map(({ item, quantities }) => ({
      ...item,
      quantity: this.joinQuantities(quantities),
    }));
  });

  readonly shoppingItems = computed<ShoppingItem[]>(() => {
    const checked = this.checkedIds();
    const removed = this.removedIds();

    return [...this.plannedItems(), ...this.customItems()]
      .filter((item) => !removed.includes(item.id))
      .map((item) => ({ ...item, checked: checked.includes(item.id) }));
  });

  
  readonly removedCount = computed(
    () => this.plannedItems().filter((i) => this.removedIds().includes(i.id)).length,
  );

  readonly groupedShoppingItems = computed(() => {
    const aisles: GroceryAisle[] = ['Produce', 'Pantry', 'Protein & dairy', 'Custom items'];
    const items = this.shoppingItems();
    return aisles
      .map((aisle) => ({
        aisle,
        items: items.filter((i) => i.aisle === aisle),
      }))
      .filter((group) => group.items.length > 0);
  });

  constructor() {
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    effect((onCleanup) => {
      const uid = this.auth.uid();
      const demo = this.auth.isDemo();
      this.lastAddedCustomBanner.set('');
      this.customItems.set([]);
      this.checkedIds.set([]);
      this.removedIds.set([]);

      if (!uid || !isBrowser) {
        this.slots.set(demo ? DEMO_PLANNER_SLOTS : INITIAL_PLANNER_SLOTS);
        if (demo) this.customItems.set([{ id: 'demo-custom', name: 'Kitchen paper', quantity: '1 roll', aisle: 'Custom items', checked: false, isCustom: true }]);
        this.plannerLoaded = this.shoppingLoaded = true;
        return;
      }

      this.slots.set(EMPTY_SLOTS);
      this.plannerLoaded = this.shoppingLoaded = false;

      const stopPlanner = onSnapshot(
        doc(this.firestore, 'users', uid, 'data', 'planner'),
        (snapshot) => {
          const saved = (snapshot.data()?.['slots'] ?? {}) as Record<string, string>;
          this.slots.set(
            EMPTY_SLOTS.map((s) => ({ ...s, recipeId: saved[`${s.dayKey}_${s.mealType}`] ?? null })),
          );
          this.plannerLoaded = true;
        },
        reportError,
      );

      const stopShopping = onSnapshot(
        doc(this.firestore, 'users', uid, 'data', 'shopping'),
        (snapshot) => {
          const data = snapshot.data() ?? {};
          this.customItems.set(data['custom'] ?? []);
          this.checkedIds.set(data['checked'] ?? []);
          this.removedIds.set(data['removed'] ?? []);
          this.shoppingLoaded = true;
        },
        reportError,
      );

      onCleanup(() => {
        stopPlanner();
        stopShopping();
      });
    });
  }

  getSlotRecipe(dayKey: string, mealType: MealType): Recipe | undefined {
    const slot = this.slots().find((s) => s.dayKey === dayKey && s.mealType === mealType);
    if (!slot?.recipeId) return undefined;
    return this.recipeService.getById(slot.recipeId);
  }

  assignMeal(dayKey: string, mealType: MealType, recipeId: string | null): void {
    if (!this.plannerLoaded) return;

    this.slots.update((list) =>
      list.map((s) =>
        s.dayKey === dayKey && s.mealType === mealType ? { ...s, recipeId } : s,
      ),
    );
    this.savePlanner();

    const recipe = recipeId ? this.recipeService.getById(recipeId) : undefined;
    if (recipe && this.shoppingLoaded) {
      const ids = recipe.ingredients.map((i) => itemId(i.name));
      this.removedIds.update((list) => list.filter((id) => !ids.includes(id)));
      this.checkedIds.update((list) => list.filter((id) => !ids.includes(id)));
      this.saveShopping();
    }
  }

  addRecipeToNextAvailableSlot(recipeId: string): { dayLabel: string; mealType: MealType } {
    const monDinner = this.slots().find(
      (s) => s.dayKey === 'mon' && s.mealType === 'Dinner' && !s.recipeId,
    );
    const target =
      monDinner ?? this.slots().find((s) => !s.recipeId) ?? { dayKey: 'mon', mealType: 'Dinner' as MealType };

    this.assignMeal(target.dayKey, target.mealType, recipeId);
    const dayObj = this.days.find((d) => d.key === target.dayKey);
    return {
      dayLabel: dayObj?.fullName ?? 'Monday',
      mealType: target.mealType,
    };
  }

  toggleItemChecked(id: string): void {
    if (!this.shoppingLoaded) return;
    this.checkedIds.update((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    );
    this.saveShopping();
  }

  addCustomItem(name: string, quantity: string): void {
    const cleanName = name.trim();
    if (!cleanName || !this.shoppingLoaded) return;

    const item: ShoppingItem = {
      id: `custom-${Date.now()}`,
      name: cleanName,
      quantity: quantity.trim() || '1',
      aisle: 'Custom items',
      checked: false,
      isCustom: true,
    };
    this.customItems.update((list) => [...list, item]);
    this.lastAddedCustomBanner.set(`✓ ${cleanName} added`);
    this.saveShopping();
  }

  removeItem(item: ShoppingItem): void {
    if (!this.shoppingLoaded) return;

    if (item.isCustom) {
      this.customItems.update((list) => list.filter((i) => i.id !== item.id));
    } else {
      this.removedIds.update((list) => [...list, item.id]);
    }
    this.checkedIds.update((list) => list.filter((id) => id !== item.id));
    this.lastAddedCustomBanner.set('');
    this.saveShopping();
  }

  restoreRemovedItems(): void {
    if (!this.shoppingLoaded) return;
    this.removedIds.set([]);
    this.saveShopping();
  }

  private joinQuantities(quantities: string[]): string {
    const counts = new Map<string, number>();
    for (const q of quantities) {
      counts.set(q, (counts.get(q) ?? 0) + 1);
    }
    return [...counts].map(([q, n]) => (n > 1 ? `${n} × ${q}` : q)).join(' + ');
  }

  private savePlanner(): void {
    const uid = this.auth.uid();
    if (!uid) return;

    const slots: Record<string, string> = {};
    for (const s of this.slots()) {
      if (s.recipeId) slots[`${s.dayKey}_${s.mealType}`] = s.recipeId;
    }
    setDoc(doc(this.firestore, 'users', uid, 'data', 'planner'), { slots }).catch(reportError);
  }

  private saveShopping(): void {
    const uid = this.auth.uid();
    if (!uid) return;

    setDoc(doc(this.firestore, 'users', uid, 'data', 'shopping'), {
      custom: this.customItems(),
      checked: this.checkedIds(),
      removed: this.removedIds(),
    }).catch(reportError);
  }
}
