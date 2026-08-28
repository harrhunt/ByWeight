import {
	sqliteTable,
	primaryKey,
	integer,
	real,
	text,
} from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

export const ingredients = sqliteTable("ingredient", {
	id: integer("id").primaryKey(),
	name: text("name"),
	energyDensity: real("energyDensity"),
	recipeId: integer("recipeId"),
});

export const ingredientRelations = relations(ingredients, ({ many }) => ({
	ingredientsToRecipes: many(ingredientsToRecipes),
}));

export const recipes = sqliteTable("recipe", {
	id: integer("id").primaryKey(),
	name: text("name"),
	weight: real("weight"),
	calories: real("calories"),
	energyDensity: real("energyDensity"),
});

export const recipesRelations = relations(recipes, ({ many }) => ({
	ingredientsToRecipes: many(ingredientsToRecipes),
}));

export const ingredientsToRecipes = sqliteTable(
	"ingredients_to_recipes",
	{
		ingredientId: integer("ingredient_id")
			.notNull()
			.references(() => ingredients.id),
		recipeId: integer("recipe_id")
			.notNull()
			.references(() => recipes.id),
		weight: real("weight"),
		calories: real("calories"),
	},
	(t) => {
		primaryKey({ columns: [t.ingredientId, t.recipeId] });
	},
);

export const ingredientsToRecipesRelations = relations(
	ingredientsToRecipes,
	({ one }) => ({
		ingredient: one(ingredients, {
			fields: [ingredientsToRecipes.ingredientId],
			references: [ingredients.id],
		}),
		recipes: one(recipes, {
			fields: [ingredientsToRecipes.recipeId],
			references: [recipes.id],
		}),
	}),
);
