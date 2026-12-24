import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { appConfig } from './app.config';
import { AuthService } from './core/services/auth.service';
import { NotificationService } from './core/services/notification.service';
import { PlannerService } from './core/services/planner.service';
import { RecipeService } from './core/services/recipe.service';
import { SEED_RECIPES, DEMO_USER } from './core/data/seed-data';
import { CUISINES, SearchFilters } from './core/models/mealmate.models';

const filters: SearchFilters = {
  query: '', category: 'All categories', time: 'Any time', difficulty: 'Any difficulty',
  ingredient: 'Any ingredient', sort: 'Recommended',
};

describe('MealMate demo (no live Firebase writes)', () => {
  beforeEach(async () => {
    const auth = {
      uid: signal<string | null>(null), user: signal(DEMO_USER), isDemo: signal(true),
      isGuest: signal(false), isLoggedIn: signal(false),
      requireLogin: () => true, hasSession: async () => true,
    };
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [...appConfig.providers, { provide: AuthService, useValue: auth }],
    }).compileComponents();
    TestBed.inject(RecipeService);
    TestBed.inject(PlannerService);
    TestBed.inject(NotificationService);
    TestBed.tick();
  });

  it('creates the root app', () => {
    expect(TestBed.createComponent(App).componentInstance).toBeTruthy();
  });

  it('has unique, complete sample recipes and all cuisines/categories', () => {
    expect(SEED_RECIPES.length).toBe(18);
    expect(new Set(SEED_RECIPES.map(r => r.id)).size).toBe(SEED_RECIPES.length);
    for (const recipe of SEED_RECIPES) {
      expect(recipe.title && recipe.description && recipe.image && recipe.authorName).toBeTruthy();
      expect(recipe.ingredients.length).toBeGreaterThan(0);
      expect(recipe.steps.length).toBeGreaterThan(0);
      expect(recipe.reviews.length).toBeGreaterThan(0);
      expect(Object.values(recipe.nutrition).every(Boolean)).toBe(true);
    }
    const recipes = TestBed.inject(RecipeService);
    for (const cuisine of CUISINES) {
      expect(recipes.filterRecipes({ ...filters, cuisine }).length).toBeGreaterThan(0);
    }
    expect(recipes.filterRecipes({ ...filters, cuisine: 'Egyptian' }).length).toBe(6);
    for (const category of ['Breakfast','Lunch','Dinner','Desserts','Healthy','Vegetarian'] as const) {
      expect(recipes.filterRecipes({ ...filters, category }).length).toBeGreaterThan(0);
    }
    expect(recipes.filterRecipes({ ...filters, query: 'Egyptian' }).length).toBe(6);
    const quick = recipes.filterRecipes({ ...filters, time: '30 minutes or less', ingredient: 'Avocado', sort: 'Quickest' });
    expect(quick.every(r => r.totalMinutes <= 30 && r.ingredients.some(i => i.name.toLowerCase().includes('avocado')))).toBe(true);
    expect(quick.map(r => r.totalMinutes)).toEqual([...quick.map(r => r.totalMinutes)].sort((a,b) => a-b));
  });

  it('saves, likes, follows, comments, rates and manages owned recipes', async () => {
    const recipes = TestBed.inject(RecipeService);
    expect(recipes.savedRecipes().length).toBeGreaterThan(0);
    expect(recipes.followingIds().length).toBeGreaterThan(0);
    recipes.toggleSave('harvest-crunch-bowl');
    expect(recipes.getById('harvest-crunch-bowl')?.saved).toBe(true);
    recipes.toggleLike('harvest-crunch-bowl');
    expect(recipes.getById('harvest-crunch-bowl')?.liked).toBe(true);
    recipes.toggleFollow('seed-lena-park');
    expect(recipes.isFollowing('seed-lena-park')).toBe(false);
    recipes.addComment('harvest-crunch-bowl', 'Tasty and crisp!');
    const review = recipes.getById('harvest-crunch-bowl')!.reviews.find(r => r.mine)!;
    expect(review.comment).toBe('Tasty and crisp!');
    recipes.updateComment('harvest-crunch-bowl', review.id, 'Great!');
    expect(recipes.getById('harvest-crunch-bowl')!.reviews[0].comment).toBe('Great!');
    recipes.rateRecipe('harvest-crunch-bowl', 4);
    expect(recipes.getById('harvest-crunch-bowl')!.reviews[0].rating).toBe(4);
    recipes.deleteComment('harvest-crunch-bowl', review.id);
    expect(recipes.getById('harvest-crunch-bowl')!.reviews.some(r => r.id === review.id)).toBe(false);
    const created = await recipes.createRecipe({
      title: 'Lemon herb couscous', description: 'Light and citrusy.',
      ingredients: [{ name: 'Couscous', quantity: '1 cup' }],
      steps: [{ title: 'Step 1', description: 'Steep in hot water.' }],
      cookingTime: '15 min', servings: 2, category: 'Lunch', image: 'assets/images/cat-healthy.png',
    });
    expect(recipes.getById(created.id)?.ownedByUser).toBe(true);
    await recipes.updateRecipe(created.id, { title: 'Herbed lemon couscous' });
    expect(recipes.getById(created.id)?.title).toBe('Herbed lemon couscous');
    await recipes.deleteRecipe(created.id);
    expect(recipes.getById(created.id)).toBeUndefined();
    expect(await recipes.updateRecipe('harvest-crunch-bowl', { title: 'Altered' })).toBeUndefined();
    await recipes.deleteRecipe('harvest-crunch-bowl');
    expect(recipes.getById('harvest-crunch-bowl')).toBeTruthy();
  });

  it('populates every planner slot and supports shopping list actions', () => {
    const planner = TestBed.inject(PlannerService);
    expect(planner.slots().length).toBe(28);
    expect(planner.slots().every(s => s.recipeId && planner.getSlotRecipe(s.dayKey, s.mealType))).toBe(true);
    expect(planner.groupedShoppingItems().length).toBe(4);
    planner.assignMeal('mon', 'Dinner', null);
    expect(planner.getSlotRecipe('mon','Dinner')).toBeUndefined();
    planner.assignMeal('mon', 'Dinner', 'harvest-crunch-bowl');
    expect(planner.getSlotRecipe('mon','Dinner')?.id).toBe('harvest-crunch-bowl');
    const greens = () => planner.shoppingItems().find(i => i.id === 'ing:mixed greens');
    planner.toggleItemChecked('ing:mixed greens');
    expect(greens()?.checked).toBe(true);
    planner.removeItem(greens()!);
    expect(greens()).toBeUndefined();
    planner.restoreRemovedItems();
    expect(greens()).toBeDefined();
    planner.addCustomItem('Oat milk', '1 carton');
    const milk = planner.shoppingItems().find(i => i.name === 'Oat milk')!;
    expect(milk).toBeDefined();
    planner.removeItem(milk);
    expect(planner.shoppingItems().some(i => i.name === 'Oat milk')).toBe(false);
  });

  it('populates notifications and marks them read', () => {
    const n = TestBed.inject(NotificationService);
    expect(n.todayNotifications().length).toBeGreaterThan(0);
    expect(n.earlierNotifications().length).toBeGreaterThan(0);
    expect(n.unreadCount()).toBe(2);
    n.markAllRead();
    expect(n.unreadCount()).toBe(0);
  });

  it('renders the main demo routes with actual components', async () => {
    const harness = await RouterTestingHarness.create();
    for (const [path, title] of [
      ['/', 'Discover'], ['/recipes?cuisine=Egyptian', 'Egyptian Koshari'],
      ['/recipes/egyptian-koshari','Egyptian Koshari'], ['/planner','Meal planner'],
      ['/shopping-list','Shopping list'], ['/saved','Saved recipes'], ['/profile','Maya Chen'],
      ['/people','Find people'], ['/people/seed-lena-park','Lena Park'], ['/notifications','Notifications'],
      ['/recipes/new','Add recipe'],
    ]) {
      await harness.navigateByUrl(path);
      harness.detectChanges();
      expect(harness.routeNativeElement?.textContent?.toLowerCase()).toContain(title.toLowerCase());
    }
  });
});
