import { UserPageComponent } from './features/people/user-page.component';
import { Routes } from '@angular/router';
import { startGuard, userGuard } from './core/guards/start.guard';
import { PeoplePageComponent } from './features/people/people-page.component';
import { AuthPageComponent } from './features/auth/auth-page.component';
import { HomePageComponent } from './features/home/home-page.component';
import { NotificationsPageComponent } from './features/notifications/notifications-page.component';
import { MealPlannerPageComponent } from './features/planner/meal-planner-page.component';
import { ProfilePageComponent } from './features/profile/profile-page.component';
import { RecipeDetailPageComponent } from './features/recipes/recipe-detail-page.component';
import { RecipeFormPageComponent } from './features/recipes/recipe-form-page.component';
import { SavedRecipesPageComponent } from './features/saved/saved-recipes-page.component';
import { SearchResultsPageComponent } from './features/search/search-results-page.component';
import { ShoppingListPageComponent } from './features/shopping/shopping-list-page.component';
import { AppShellComponent } from './shared/components/app-shell/app-shell.component';

export const routes: Routes = [
  {
    path: 'login',
    component: AuthPageComponent,
    data: { mode: 'login' },
    title: 'Log in — MealMate',
  },
  {
    path: 'register',
    component: AuthPageComponent,
    data: { mode: 'register' },
    title: 'Create account — MealMate',
  },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [startGuard],
    children: [
      {
        path: '',
        component: HomePageComponent,
        title: 'MealMate — Discover recipes. Plan better. Eat happier.',
      },
      {
        path: 'recipes',
        component: SearchResultsPageComponent,
        title: 'Explore Recipes — MealMate',
      },
      {
        path: 'recipes/new',
        canActivate: [userGuard],
        component: RecipeFormPageComponent,
        data: { mode: 'create' },
        title: 'Add Recipe — MealMate',
      },
      {
        path: 'recipes/:id/edit',
        canActivate: [userGuard],
        component: RecipeFormPageComponent,
        data: { mode: 'edit' },
        title: 'Edit Recipe — MealMate',
      },
      {
        path: 'recipes/:id',
        component: RecipeDetailPageComponent,
        title: 'Recipe Details — MealMate',
      },
      {
        path: 'planner',
        canActivate: [userGuard],
        component: MealPlannerPageComponent,
        title: 'Meal Planner — MealMate',
      },
      {
        path: 'shopping-list',
        canActivate: [userGuard],
        component: ShoppingListPageComponent,
        title: 'Shopping List — MealMate',
      },
      {
        path: 'saved',
        canActivate: [userGuard],
        component: SavedRecipesPageComponent,
        title: 'Saved Recipes — MealMate',
      },
      {
        path: 'profile',
        canActivate: [userGuard],
        component: ProfilePageComponent,
        title: 'Your Profile — MealMate',
      },
      {
        path: 'people',
        component: PeoplePageComponent,
        title: 'Find People — MealMate',
      },
      { path: 'people/:id', component: UserPageComponent, title: 'Profile — MealMate' },
      {
        path: 'notifications',
        canActivate: [userGuard],
        component: NotificationsPageComponent,
        title: 'Notifications — MealMate',
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
