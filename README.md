# AI-Driven Smart Traffic & Emergency Routing Simulator

An interactive web application that simulates traffic conditions across a road network and helps users explore traffic monitoring, route selection, signal management, emergency-vehicle priority, and traffic analytics.

**GitHub repository:** https://github.com/gaddeanjali31/Traffic-Simulator

---

## 1. Project at a glance

The application provides a map-based traffic simulation. Users can add junctions and roads, observe changing traffic levels, calculate a shortest route between two junctions, and view traffic and signal statistics.

### Main capabilities

- **Interactive map:** Displays the road network on an OpenStreetMap layer using Leaflet.
- **Junction management:** Add junctions by selecting a map location and providing a name.
- **Road management:** Connect junctions and provide road-distance information.
- **Traffic simulation:** Simulated vehicle counts and traffic levels are updated automatically by the application.
- **Traffic prediction:** A rule-based prediction utility categorizes junction traffic using vehicle-count thresholds.
- **Traffic signal management:** Signal states are updated based on traffic level; junctions with an active emergency receive green-signal priority.
- **Shortest-route calculation:** Uses Dijkstra's algorithm on the road graph to find a minimum-distance route.
- **Accident simulation:** Accident-affected roads are excluded from the graph used for route calculation, allowing a route to be recalculated.
- **Weather setting:** Provides weather options used by the route/travel-time simulation.
- **Route recommendation:** Checks traffic on the selected route and can display an alternative direct road when one is available.
- **Vehicle animation:** Displays a vehicle moving along the selected route.
- **Analytics dashboard:** Shows junction, road, vehicle, traffic, prediction, emergency, accident, and signal summaries with charts.
- **Browser-based persistence:** Junction and road data are stored in the browser's `localStorage`.

> **Important implementation note:** The current project code uses simulated traffic values and threshold-based prediction/signal rules. It does not contain a trained machine-learning model or a live external traffic-data integration. The project is best described as an AI-inspired / rule-based traffic simulation unless a trained model or live data source is added later.

---

## 2. Technology stack

| Area | Technology |
|---|---|
| Frontend | React |
| Language | JavaScript |
| Map | Leaflet, React Leaflet, OpenStreetMap |
| Charts | Chart.js, react-chartjs-2 |
| Navigation | React Router |
| Route algorithm | Dijkstra's shortest-path algorithm |
| Data storage | Browser localStorage |
| Styling | CSS |

The supplied source archive contains a React frontend in the `frontend/` directory. No separate backend service or database configuration is included in this archive.

---

## 3. Project structure

```text
Traffic-Simulator/
├── README.md
├── package.json
├── package-lock.json
└── frontend/
    ├── package.json
    ├── public/
    └── src/
        ├── App.js
        ├── index.js
        ├── components/
        │   ├── CityMap.js
        │   ├── Navbar.jsx
        │   └── Sidebar.jsx
        ├── pages/
        │   ├── Home.jsx
        │   ├── Dashboard.jsx
        │   ├── Map.jsx
        │   ├── Analytics.jsx
        │   └── Settings.jsx
        └── utils/
            ├── aiSignal.js
            ├── dijkstra.js
            ├── graph.js
            ├── predictTraffic.js
            └── recommendRoute.js
```

---

## 4. Requirements

Install the following before running the project:

- Node.js (LTS version recommended)
- npm (installed with Node.js)
- A modern browser such as Chrome, Edge, or Firefox
- Internet access for loading OpenStreetMap map tiles

Check that Node.js and npm are installed:

```bash
node -v
npm -v
```

---

## 5. Run the project locally

1. Download or clone the repository.
2. Open the project folder in VS Code.
3. Open a terminal.
4. Move into the frontend folder:

```bash
cd frontend
```

5. Install the dependencies:

```bash
npm install
```

6. Start the development server:

```bash
npm start
```

7. Open the local address printed in the terminal. With the default Create React App configuration, it is:

```text
http://localhost:3000
```

To create a production build:

```bash
npm run build
```

---

## 6. Application pages

The React Router configuration currently defines these pages:

| Page | Route | Purpose |
|---|---|---|
| Home | `/` | Project landing page |
| Dashboard | `/dashboard` | Traffic overview |
| Map | `/map` | Add junctions/roads and use traffic and route simulation features |
| Analytics | `/analytics` | Traffic, prediction, signal, vehicle, emergency, and accident summaries |
| Settings | `/settings` | Application settings page |

---

## 7. Suggested first-time usage

1. Start the application and open the **Map** page.
2. Add at least two junctions by selecting locations on the map and entering junction names.
3. Create a road between the junctions and enter its distance.
4. Add more junctions and roads to form a connected network.
5. Select a start junction and destination, then calculate a route.
6. Observe the traffic level and signal information on the map.
7. Try the available weather, accident, and emergency-vehicle simulation controls.
8. Open **Analytics** to review the summary cards and charts.

A route can only be found when the selected junctions are connected through roads that are not marked as accident-affected.

---

## 8. How the main logic works

### Traffic categorization

The current prediction utility classifies junctions using the vehicle count:

- Fewer than 40 vehicles: Low
- 40–69 vehicles: Medium
- 70 or more vehicles: High

The application generates simulated vehicle counts; these values are not collected from real road sensors.

### Signal updates

The signal utility assigns signal states according to the junction's traffic category. An active emergency at a junction overrides the normal rule and gives that junction a green signal.

### Shortest route

1. Junctions are treated as graph nodes.
2. Roads are treated as weighted, two-way edges.
3. Accident-affected roads are omitted from the graph.
4. Dijkstra's algorithm calculates a minimum-distance path between the selected start and destination.

### Analytics

The Analytics page reads the saved junction and road arrays from `localStorage` and refreshes its displayed values periodically. The charts summarize the current browser's stored simulation data.

---

## 9. Data storage and sharing

The application currently stores the `junctions` and `roads` arrays in the browser's `localStorage`.

This means:

- Data remains in the same browser profile after a page refresh.
- Data is not automatically shared with another person or another computer.
- Clearing browser site data can remove the saved simulation.
- Opening the deployed site in another browser may show an empty simulation.

For shared, multi-user data, the project would need a backend API and a database. Those are not present in the supplied archive.

---

## 10. Troubleshooting

### `npm` is not recognized

Install Node.js, reopen the terminal, and check `node -v` and `npm -v`.

### Dependencies are missing

Run this from the `frontend` directory:

```bash
npm install
```

### The map is blank

Check the internet connection and browser console. The map uses OpenStreetMap tiles and needs network access to load them.

### No route is found

Check that:
- Both junctions exist.
- The roads connect the selected junctions.
- The road network is connected.
- The required roads are not marked as accident-affected.

### Analytics shows zero values

Add junctions and roads in the Map page in the same browser. Analytics reads the current browser's localStorage data.

---

## 11. Deployment note

The supplied project is a React frontend. It can be built as a static frontend using `npm run build` and hosted on a static hosting service. A static host does not automatically provide a backend or shared database.

If deploying to GitHub Pages, configure the repository's base path and client-side route fallback as needed. Test every page using the deployed URL. The current archive does not include GitHub Pages deployment scripts or a configured `homepage` field.

---

## 12. Repository maintenance

When updating the GitHub repository, do not commit generated dependencies such as `node_modules/` or build output unless there is a specific reason. Keep the source files, package manifests, lockfiles, and this README in version control.

Typical Git commands, run from the repository root:

```bash
git status
git add README.md frontend
git commit -m "Add project documentation"
git push origin main
```

Review `git status` before committing so that only the intended project files are included.

---

## 13. Future enhancements

Possible next steps include:

- Connect real traffic feeds or sensor data.
- Train and evaluate an ML model using a documented traffic dataset.
- Add a backend and database for shared, persistent junction and road data.
- Add user authentication and role-based access if multi-user operation is required.
- Improve route recommendations to compare multiple complete alternative paths, not only a direct road.
- Add automated tests for route calculation, traffic categorization, and signal rules.
- Add deployment configuration and verify direct navigation to every page.

---

## 14. Project summary

The AI-Driven Smart Traffic & Emergency Routing Simulator is a React-based traffic simulation project that combines an interactive map, simulated traffic monitoring, rule-based traffic prediction and signal updates, Dijkstra-based route calculation, emergency priority, accident scenarios, and an analytics dashboard. It is designed as an educational and demonstration project that can be extended with real traffic data, trained ML models, and backend services.
