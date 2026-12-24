import { cleanAvatar } from './people.service';
const cleanSeed = (a: string, authorId?: string) => (authorId ? cleanAvatar(a) : a);
import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  Firestore,
  addDoc,
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
} from '@angular/fire/firestore';

import { SEED_RECIPES } from '../data/seed-data';
import {
  DifficultyLevel,
  MealCategory,
  Recipe,
  RecipeIngredient,
  RecipeStep,
  SearchFilters,
} from '../models/mealmate.models';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';
import { reportError } from './report-error';

export interface CreateRecipePayload {
  title: string;
  description: string;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  cookingTime: string;
  servings: number;
  category: MealCategory;
  image: string;
  cuisine?: string;
  nutrition?: Recipe['nutrition'];
}

export interface RecipeRating {
  recipeId: string;
  userId: string;
  rating: number;
}

export interface RecipeComment {
  id: string;
  recipeId: string;
  userId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  createdAt: number;
}


export function authorIdOf(recipe: Recipe): string {
  return recipe.authorId ?? 'seed-' + recipe.authorName.toLowerCase().replace(/\s+/g, '-');
}

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private readonly auth = inject(AuthService);
  private readonly firestore = inject(Firestore);
  private readonly notificationService = inject(NotificationService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  
  private readonly cloudRecipes = signal<Recipe[]>([]);
  private readonly cloudRatings = signal<RecipeRating[]>([]);
  private readonly cloudComments = signal<RecipeComment[]>([]);

  
  private readonly localRecipes = signal<Recipe[]>(SEED_RECIPES.map((r) => ({ ...r })));
  private readonly localRatings = signal<RecipeRating[]>([]);
  private readonly localComments = signal<RecipeComment[]>([]);

  private readonly savedIds = signal<string[]>([]);
  private readonly likedIds = signal<string[]>([]);
  readonly followingIds = signal<string[]>([]);
  private readonly lastPublishedId = signal('');

  readonly followersCount = signal(0);
  readonly demoFollowerIds = signal<string[]>([]);
  readonly isLoading = signal(this.isBrowser);
  readonly statusMessage = signal<string>('');
  readonly editStatusMessage = signal<string>('');

  readonly recipes = computed<Recipe[]>(() => {
    const uid = this.auth.uid();
    const user = this.auth.user();
    const saved = this.savedIds();
    const liked = this.likedIds();
    const following = this.followingIds();
    const ratings = this.auth.isDemo() ? this.localRatings() : [...this.cloudRatings(), ...this.localRatings()];
    const comments = (this.auth.isDemo() ? this.localComments() : [...this.cloudComments(), ...this.localComments()]).sort(
      (a, b) => b.createdAt - a.createdAt,
    );

    const base = uid
      ? SEED_RECIPES.map((r) => ({ ...r, ownedByUser: false }))
      : this.localRecipes();

    const ids = new Set(base.map((r) => r.id));
    return [...base, ...this.cloudRecipes().filter((r) => !this.auth.isDemo() && !ids.has(r.id))].map((recipe) => {
      const mine = !!uid && recipe.authorId === uid;
      const myRatings = ratings.filter((r) => r.recipeId === recipe.id);
      const recipeComments = comments.filter((c) => c.recipeId === recipe.id);

      
      const baseCount = recipe.reviewCount;
      const stars = myRatings.reduce((sum, r) => sum + r.rating, 0);
      const totalRatings = baseCount + myRatings.length;
      const average = totalRatings
        ? Number(((recipe.rating * baseCount + stars) / totalRatings).toFixed(1))
        : 0;

      const newReviews = recipeComments.map((c) => ({
        id: c.id,
        authorName: c.authorName,
        authorAvatar: cleanAvatar(c.authorAvatar),
        rating: myRatings.find((r) => r.userId === c.userId)?.rating ?? 0,
        comment: c.text,
        postedAt: c.createdAt,
        mine: c.userId === (uid ?? 'guest'),
      }));

      return {
        ...recipe,
        authorName: mine ? user.name : recipe.authorName,
        authorAvatar: cleanSeed(mine ? user.avatar : recipe.authorAvatar, recipe.authorId),
        ownedByUser: mine || (!uid && !!recipe.ownedByUser),
        justPublished: recipe.id === this.lastPublishedId(),
        saved: saved.includes(recipe.id),
        liked: liked.includes(recipe.id),
        authorFollowed: following.includes(authorIdOf(recipe)),
        rating: average,
        reviewCount: totalRatings + recipeComments.filter(c => !myRatings.some(r => r.userId === c.userId)).length,
        reviews: [...newReviews, ...recipe.reviews],
      };
    });
  });

  
  readonly myActivity = computed(() => {
    const uid = this.auth.uid();
    return (this.auth.isDemo() ? this.localComments() : this.cloudComments())
      .filter((c) => c.userId === (uid ?? 'guest'))
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 3)
      .map((c) => ({
        id: c.id,
        recipeId: c.recipeId,
        title: this.recipes().find((r) => r.id === c.recipeId)?.title ?? 'a recipe',
        date: new Date(c.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      }));
  });

  readonly featuredRecipes = computed(() => this.recipes().filter((r) => r.featured));
  readonly popularRecipes = computed(() => this.recipes().filter((r) => r.popular));
  readonly savedRecipes = computed(() => this.recipes().filter((r) => r.saved));
  readonly userRecipes = computed(() => this.recipes().filter((r) => r.ownedByUser));

  constructor() {
    this.listenToPublicData();
    this.listenToUserData();
  }

  getById(id: string): Recipe | undefined {
    return this.recipes().find((r) => r.id === id);
  }

  toggleSave(recipeId: string): void {
    this.toggle(this.savedIds, 'saved', recipeId);
  }

  toggleLike(recipeId: string): void {
    const added = this.toggle(this.likedIds, 'liked', recipeId);
    if (added) {
      this.notifyOwner(recipeId, 'LIKE', 'liked');
    }
  }

  toggleFollowAuthor(recipeId: string): void {
    const recipe = this.getById(recipeId);
    if (recipe) this.toggleFollow(authorIdOf(recipe));
  }

  isFollowing(authorId: string): boolean {
    return this.followingIds().includes(authorId);
  }

  toggleFollow(authorId: string): void {
    const uid = this.auth.uid();
    if (authorId === uid || (this.auth.isDemo() && authorId === 'seed-maya-chen')) return; 

    const added = this.toggle(this.followingIds, 'following', authorId);
    if (!uid) return;

    const followerDoc = doc(this.firestore, 'authors', authorId, 'followers', uid);
    const write = added ? setDoc(followerDoc, { createdAt: Date.now() }) : deleteDoc(followerDoc);
    write.catch(reportError);

    if (added && !authorId.startsWith('seed-')) {
      this.notificationService.send(authorId, `follow_${uid}`, {
        message: `${this.auth.user().name} started following you.`,
        tag: 'FOLLOW',
        targetRoute: '/people',
      });
    }
  }

  updateComment(recipeId: string, commentId: string, comment: string): void {
    const text = comment.trim().slice(0, 1000);
    if (!text) return;

    if (this.auth.uid()) {
      updateDoc(doc(this.firestore, 'recipes', recipeId, 'comments', commentId), { text }).catch(
        reportError,
      );
    } else {
      this.localComments.update((list) =>
        list.map((c) => (c.id === commentId ? { ...c, text } : c)),
      );
    }
  }

  deleteComment(recipeId: string, commentId: string): void {
    if (this.auth.uid()) {
      deleteDoc(doc(this.firestore, 'recipes', recipeId, 'comments', commentId)).catch(reportError);
    } else {
      this.localComments.update((list) => list.filter((c) => c.id !== commentId));
    }
  }

  addComment(recipeId: string, comment: string): void {
    const text = comment.trim().slice(0, 1000);
    if (!text) return;

    const uid = this.auth.uid();
    const user = this.auth.user();
    const data = {
      recipeId,
      userId: uid ?? 'guest',
      authorName: user.name,
      authorAvatar: user.avatar,
      text,
      createdAt: Date.now(),
    };

    if (!uid) {
      this.localComments.update((list) => [...list, { id: `rev-${Date.now()}`, ...data }]);
      return;
    }

    addDoc(collection(this.firestore, 'recipes', recipeId, 'comments'), data).catch(reportError);
    this.notifyOwner(recipeId, 'COMMENT', 'commented on', `comment_${uid}_${Date.now()}`);
  }

  rateRecipe(recipeId: string, stars: number): void {
    const uid = this.auth.uid();
    const rating: RecipeRating = {
      recipeId,
      userId: uid ?? 'guest',
      rating: Math.max(1, Math.min(5, Math.round(stars))),
    };

    if (!uid) {
      this.localRatings.update((list) => [...list.filter((r) => r.recipeId !== recipeId), rating]);
      return;
    }

    setDoc(doc(this.firestore, 'recipes', recipeId, 'ratings', uid), rating).catch(reportError);
    this.notifyOwner(recipeId, 'COMMENT', 'rated');
  }

  async createRecipe(payload: CreateRecipePayload): Promise<Recipe> {
    const uid = this.auth.uid();
    const user = this.auth.user();
    const id = uid
      ? doc(collection(this.firestore, 'recipes')).id
      : `custom-recipe-${Date.now()}`;
    const minutes = parseInt(payload.cookingTime, 10) || 15;
    const difficulty: DifficultyLevel = minutes > 30 ? 'Medium' : 'Easy';
    const title = payload.title.trim() || 'Untitled recipe';
    const description = payload.description.trim();

    const recipe: Recipe = {
      id,
      title,
      eyebrow: `${payload.category.toUpperCase()}  /  HOMEMADE`,
      category: payload.category,
      tags: [payload.category],
      cuisine: payload.cuisine || 'Other',
      description,
      quickDescription: description,
      image: payload.image || 'assets/images/cat-healthy.png',
      authorName: user.name,
      authorAvatar: user.avatar,
      prepTime: '5 min',
      cookTime: payload.cookingTime.trim() || '15 min',
      totalMinutes: minutes + 5,
      difficulty,
      servings: payload.servings || 2,
      rating: 0,
      reviewCount: 0,
      ingredients: payload.ingredients.filter((i) => i.name.trim().length > 0),
      steps: payload.steps.filter((s) => s.description.trim().length > 0),
      nutrition: payload.nutrition ?? { energy: '—', protein: '—', carbs: '—', fat: '—' },
      reviews: [],
    };

    if (!uid) {
      this.localRecipes.update((list) => [...list, { ...recipe, ownedByUser: true }]);
      this.lastPublishedId.set(id);
      this.statusMessage.set(`Published "${title}"`);
      return recipe;
    }

    await setDoc(doc(this.firestore, 'recipes', id), { ...recipe, authorId: uid });
    this.lastPublishedId.set(id);
    this.statusMessage.set(`Published "${title}"`);
    this.notificationService.send(uid, `published_${id}`, {
      message: `Your ${title} recipe was published.`,
      tag: 'RECIPE',
      targetRoute: `/recipes/${id}`,
    });
    return recipe;
  }

  async updateRecipe(recipeId: string, payload: Partial<CreateRecipePayload>): Promise<Recipe | undefined> {
    const uid = this.auth.uid();
    const source = uid ? this.cloudRecipes() : this.localRecipes();
    const current = source.find((r) => r.id === recipeId);
    if (!current || (uid ? current.authorId !== uid : !current.ownedByUser)) return undefined;

    const description = payload.description?.trim() || current.description;
    const category = payload.category || current.category;
    const minutes = parseInt(payload.cookingTime ?? '', 10) || parseInt(current.cookTime, 10) || current.totalMinutes;

    const updated: Recipe = {
      ...current,
      title: payload.title?.trim() || current.title,
      description,
      quickDescription: description,
      category,
      tags: [category],
      cuisine: payload.cuisine || current.cuisine || 'Other',
      nutrition: payload.nutrition ?? current.nutrition,
      eyebrow: `${category.toUpperCase()}  /  HOMEMADE`,
      cookTime: payload.cookingTime?.trim() || current.cookTime,
      totalMinutes: minutes + (parseInt(current.prepTime, 10) || 0),
      difficulty: minutes > 30 ? 'Medium' : 'Easy',
      servings: payload.servings || current.servings,
      image: payload.image || current.image,
      ingredients:
        payload.ingredients
          ?.filter((i) => i.name.trim())
          .map((i) => {
            const aisle = current.ingredients.find((old) => old.name === i.name)?.aisle;
            return aisle && !i.aisle ? { ...i, aisle } : i;
          }) ?? current.ingredients,
      steps: payload.steps?.filter((s) => s.description.trim()) ?? current.steps,
    };

    if (uid) {
      await setDoc(doc(this.firestore, 'recipes', recipeId), updated);
    } else {
      this.localRecipes.update((list) => list.map((r) => (r.id === recipeId ? updated : r)));
    }

    this.editStatusMessage.set(`Saved changes to ${updated.title}`);
    return updated;
  }

  async deleteRecipe(recipeId: string): Promise<void> {
    const recipe = this.getById(recipeId);
    if (!recipe?.ownedByUser) return;
    if (this.auth.uid()) {
      await deleteDoc(doc(this.firestore, 'recipes', recipeId));
    } else {
      this.localRecipes.update((list) => list.filter((r) => r.id !== recipeId));
    }
    this.editStatusMessage.set('Recipe deleted');
  }

  filterRecipes(filters: SearchFilters): Recipe[] {
    const q = filters.query.trim().toLowerCase();
    let result = this.recipes().filter((r) => {
      if (q) {
        const hay = [
          r.title,
          r.description,
          r.category,
          r.cuisine ?? 'Other',
          ...r.tags,
          ...r.ingredients.map((i) => i.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (filters.category !== 'All categories') {
        const matchesCat =
          r.category === filters.category || r.tags.includes(filters.category);
        if (!matchesCat) return false;
      }

      if (filters.time === '30 minutes or less' && r.totalMinutes > 30) return false;
      if (filters.time === 'Over 30 minutes' && r.totalMinutes <= 30) return false;

      if (filters.difficulty !== 'Any difficulty' && r.difficulty !== filters.difficulty) {
        return false;
      }

      if (filters.ingredient !== 'Any ingredient') {
        const ingNeedle = filters.ingredient.toLowerCase();
        const hasIng = r.ingredients.some((i) => i.name.toLowerCase().includes(ingNeedle));
        if (!hasIng) return false;
      }

      if (filters.cuisine && filters.cuisine !== 'Any cuisine' && (r.cuisine ?? 'Other') !== filters.cuisine) return false;

      return true;
    });

    if (filters.sort === 'Top rated') {
      result = [...result].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    } else if (filters.sort === 'Quickest') {
      result = [...result].sort((a, b) => a.totalMinutes - b.totalMinutes);
    }

    return result;
  }

  private toggle(list: typeof this.savedIds, folder: string, id: string): boolean {
    const added = !list().includes(id);
    list.update((ids) => (added ? [...ids, id] : ids.filter((x) => x !== id)));

    const uid = this.auth.uid();
    if (uid) {
      const ref = doc(this.firestore, 'users', uid, folder, id);
      const write = added ? setDoc(ref, { createdAt: Date.now() }) : deleteDoc(ref);
      write.catch(reportError);
    }
    return added;
  }

  private notifyOwner(
    recipeId: string,
    tag: 'LIKE' | 'COMMENT',
    action: string,
    key?: string,
  ): void {
    const uid = this.auth.uid();
    const recipe = this.getById(recipeId);
    if (!uid || !recipe?.authorId || recipe.authorId === uid) return;

    const type = action === 'rated' ? 'rate' : tag.toLowerCase();
    this.notificationService.send(recipe.authorId, key ?? `${type}_${uid}_${recipeId}`, {
      message: `${this.auth.user().name} ${action} your ${recipe.title}.`,
      tag,
      targetRoute: `/recipes/${recipeId}`,
      previewRecipeId: recipeId,
    });
  }

  private seedIds(flag: 'saved'): string[] {
    return SEED_RECIPES.filter((r) => r[flag]).map((r) => r.id);
  }

  private listenToPublicData(): void {
    if (!this.isBrowser) return;

    const logError = (error: unknown) => {
      console.error('Recipes:', error);
      this.isLoading.set(false);
    };

    effect((onCleanup) => {
      if (this.auth.isDemo()) {
        this.isLoading.set(false);
        this.cloudRecipes.set([]);
        this.cloudRatings.set([]);
        this.cloudComments.set([]);
        return;
      }
      this.isLoading.set(true);
      const stops = [
        onSnapshot(
          collection(this.firestore, 'recipes'),
          (snapshot) => {
            this.cloudRecipes.set(snapshot.docs.map((d) => ({ ...(d.data() as Recipe), id: d.id })));
            this.isLoading.set(false);
          },
          logError,
        ),
        onSnapshot(
          collectionGroup(this.firestore, 'ratings'),
          (snapshot) => this.cloudRatings.set(snapshot.docs.map((d) => d.data() as RecipeRating)),
          logError,
        ),
        onSnapshot(
          collectionGroup(this.firestore, 'comments'),
          (snapshot) => this.cloudComments.set(snapshot.docs.map((d) => ({ ...(d.data() as RecipeComment), id: d.id }))),
          logError,
        ),
      ];
      onCleanup(() => stops.forEach((stop) => stop()));
    });
  }

  private listenToUserData(): void {
    effect((onCleanup) => {
      const uid = this.auth.uid();
      const demo = this.auth.isDemo();

      this.savedIds.set(demo ? this.seedIds('saved') : []);
      this.likedIds.set(demo ? ['egyptian-koshari'] : []);
      this.followingIds.set(demo ? ['seed-lena-park', 'seed-sam-rivera'] : []);
      this.localRecipes.set(SEED_RECIPES.map((r) => ({ ...r })));
      this.localComments.set(demo ? [{
        id: 'demo-comment-1', recipeId: 'egyptian-koshari', userId: 'guest',
        authorName: 'Maya Chen', authorAvatar: 'assets/images/avatar-maya.png',
        text: 'The sample koshari is perfect for a shared lunch.', createdAt: Date.now() - 86400000,
      }] : []);
      this.localRatings.set([]);
      this.demoFollowerIds.set(demo ? ['seed-lena-park', 'seed-sam-rivera'] : []);
      this.followersCount.set(demo ? 2 : 0);
      this.lastPublishedId.set('');

      if (!uid || !this.isBrowser) return;

      const listenToIds = (folder: string, list: typeof this.savedIds) =>
        onSnapshot(
          collection(this.firestore, 'users', uid, folder),
          (snapshot) => list.set(snapshot.docs.map((d) => d.id)),
          (error) => console.error(folder, error),
        );

      const stops = [
        listenToIds('saved', this.savedIds),
        listenToIds('liked', this.likedIds),
        listenToIds('following', this.followingIds),
        onSnapshot(
          collection(this.firestore, 'authors', uid, 'followers'),
          (snapshot) => this.followersCount.set(snapshot.size),
          (error) => console.error('followers', error),
        ),
      ];

      onCleanup(() => stops.forEach((stop) => stop()));
    });
  }
}
