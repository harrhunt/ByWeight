<script>
    let recipeTitle = $state("");
    /**
     * @type {Ingredient[]}
     */
    let pageIngredients = $state([]);
    let weightOverride = $state(0);
    let totalWeight = $derived(
        pageIngredients.reduce((acc, val) => acc + val.weight, 0),
    );
    let totalCalories = $derived(
        pageIngredients.reduce((acc, val) => acc + val.calories, 0),
    );
    let totalEnergyDensity = $derived(
        weightOverride
            ? totalCalories / weightOverride
            : totalCalories / totalWeight,
    );

    class Ingredient {
        name = $state("");
        weight = $state(0);
        energyDensity = $state(0);
        calories = $derived(this.weight * this.energyDensity);

        constructor() {}

        toJSON() {
            return {
                name: this.name,
                weight: this.weight,
                energyDensity: this.energyDensity,
                calories: this.calories,
            };
        }

        static fromJSON({ name = "", weight = 0, energyDensity = 0 }) {
            let n = new Ingredient();
            n.name = name;
            n.weight = weight;
            n.energyDensity = energyDensity;
            return n;
        }
    }

    function downloadRecipeJSON() {
        const blob = new Blob([JSON.stringify(pageIngredients, null, 2)], {
            type: "text/json",
        });
        const url = URL.createObjectURL(blob);
        const dlElement = document.createElement("a");
        dlElement.href = url;
        dlElement.download =
            recipeTitle.replace(" ", "_") +
            (weightOverride ? `-${weightOverride}.json` : ".json");
        document.body.appendChild(dlElement);
        dlElement.click();
        document.body.removeChild(dlElement);
        URL.revokeObjectURL(url);
    }

    $inspect(pageIngredients);
</script>

<input type="text" bind:value={recipeTitle} />
<div class="ingredient-table">
    {#each pageIngredients as ingredient}
        <input type="text" bind:value={ingredient.name} />
        <input type="number" bind:value={ingredient.weight} />
        <input type="number" bind:value={ingredient.energyDensity} />
        <input type="number" disabled value={ingredient.calories.toFixed(2)} />
    {/each}
    <span></span>
    <span>{totalWeight.toFixed(2)}</span>
    <span>{totalEnergyDensity.toFixed(2)}</span>
    <span>{totalCalories.toFixed(2)}</span>
</div>

<button onclick={() => pageIngredients.push(new Ingredient())}>+</button>
<input type="number" bind:value={weightOverride} />

<button onclick={downloadRecipeJSON}>Download</button>

<div
    bind:textContent={
        () => JSON.stringify(pageIngredients, null, 2),
        (v) =>
            (pageIngredients = JSON.parse(v).map(
                (
                    /** @type {{ name?: string | undefined; weight?: number | undefined; energyDensity?: number | undefined; }} */ x,
                ) => Ingredient.fromJSON(x),
            ))
    }
    contenteditable
></div>

<style>
    [contenteditable] {
        white-space: pre-wrap;
    }
    .ingredient-table {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
    }
</style>
