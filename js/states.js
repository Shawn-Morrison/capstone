
export async function getStates() {
    try {
        const response = await fetch("./data/states.json");

        if (!response.ok) {
            throw new Error("Unable to load state data");
        }

        const states = await response.json();

        // Keep image paths beside the state data so every page uses the same
        // filename convention (including hyphenated state names).
        return states.map(state => {
            const slug = state.imageSlug || state.name.toLowerCase().replaceAll(" ", "-");

            return {
                ...state,
                flag: `images/flags/${slug}.jpg`,
                plateImage: `images/plates/${slug}.png`
            };
        });

    } catch (error) {
        console.error("Error loading states:", error);
        return [];
    }
}
