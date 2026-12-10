# License Plate Scavenger Hunt

License Plate Scavenger Hunt is a mobile-friendly browser game for spotting and collecting U.S. license plates. Players track their discoveries, learn facts about each place, and compare scores on a shared leaderboard. The collection includes all 50 states plus bonus plates for Washington, D.C., Sonora, Mexico, and Ontario, Canada.

## Project background

Created by **Shawn Morrison** as a capstone project for **CMPA coursework at Texas Tech University**.

## How to use the app

1. Run the project from a local web server. The app loads JavaScript modules and state data from JSON, so opening `index.html` directly as a file may prevent those resources from loading. You can use an editor's local-server extension, such as Live Server, or run `python -m http.server 8000` from the project folder.
2. Open the local address in a browser (for the Python example, go to `http://localhost:8000`).
3. Select an existing player or create one. The app supports up to six players on the same browser and device.
4. On the Progress page, choose **Found a Plate!**, select a plate, and add it to your collection. The app opens that place's fact page after the plate is added.
5. Browse the Collection, read place facts, and check the Leaders page to compare scores.

The first player to collect a plate earns 15 points. Other players who collect that same plate earn 10 points. This applies to the 50 state plates and the three bonus plates. Progress toward the 50-state goal counts U.S. states; bonus plates are extra discoveries.

## Technology

- **HTML5** for the app pages and content structure
- **CSS3** for responsive layouts, colors, and interactions
- **JavaScript (ES modules)** for page behavior, player profiles, collections, and scoring
- **JSON** for state and bonus-place details and facts
- **SVG** for inline interface artwork
- **Browser localStorage** for player profiles, discoveries, and scores on the current device

The project uses browser-native technologies without a front-end framework or build step.
