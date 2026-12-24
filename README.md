# MealMate

Angular standalone recipe, meal planning and shopping application with Firebase Auth, Firestore and Storage configuration.

## Run locally

Use Node.js 24 and npm. From the extracted project directory:

```bash
npm ci
npm start
```

Open http://localhost:4200.

### Discussion / project demo

On the login page, choose **Try demo with sample data**. No registration or Firebase credentials are needed for this mode.

- 18 recipes, including six Egyptian recipes.
- All six cuisine and all six category filters have results.
- 28 weekly meal slots, a generated shopping list with all four aisle groups, saved recipes, sample likes/reviews, people, followers/following, a profile and notifications.
- Try creating, editing, deleting, saving and rating a recipe; changing a plan; adding a grocery item; and marking notifications read.
- The demo is explicitly separate from real Firebase accounts. Changes remain in memory for the current app session, and refreshing or leaving the demo resets it. Regular Guest mode still permits browsing only.
- The 12 added recipes have distinct AI-generated dish illustrations bundled locally. The original recipe photos are preserved. Nutrition values marked with a tilde are rough sample estimates, and reviews/notifications are fictional demo data.

## Firebase

The original project and security rules have been retained. To use real registration and sign-in, enable Email/Password sign-in and deploy the provided Firestore rules to your own configured Firebase project. New real accounts intentionally start with their own empty personal data; the public seed recipes are still available. Do not seed fake personal activity into real accounts.

No live Firebase data was written or deployed during this revision.

## Verification

```bash
npm run build
npm test -- --watch=false
```

The automated test suite covers recipe completeness and uniqueness, all cuisine/category filters, sorting and ingredient filters, saving/liking/following/commenting/rating, creating/editing/deleting owned recipes, unauthorized edits, planner and shopping operations, notifications, and rendered demo routes.

To run the production server locally after building:

```bash
npm run serve:ssr:mealmate
```

Open http://localhost:4000. The SSR host allowlist includes localhost and 127.0.0.1 only; add your exact approved host when deploying. Do not use a wildcard.
