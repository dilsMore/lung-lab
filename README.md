# Lung Lab: Airway Explorer

An interactive educational web game designed to teach kids and students about acute respiratory responses and long-term **pulmonary remodelling** from vaping and cigarette smoke.

## Features
- **Interactive Exposure Controls**: Compare vaping (adjustable coil wattage, nicotine concentration, and flavour additives) against cigarette smoke and fresh air recovery.
- **Responsive Character & Lungs**: Real-time heart rate, breathing rate, oxygen saturation, bronchial narrowing, and collagen stiffness feedback.
- **Linked Scientific Simulation Pages**: Clicking any of the three microscope scopes (**Airway**, **Blood Vessel**, **Lymph Nodes**) opens a dedicated interactive model page (`simulations/`) pre-loaded with the user's current exposure state via URL parameters.

## Repository Structure
```text
lung-lab/
├── index.html                   # Main interactive game view
├── css/
│   └── styles.css               # Shared theme, layout, and card styles
├── js/
│   └── main.js                  # Game state, physiology rules, and mini-scope renderers
├── simulations/
│   ├── airway.html              # Advanced Airway Cross-Section & Poiseuille airflow model
│   ├── blood-vessel.html        # Pulmonary Arteriole & Endothelial shear stress model
│   └── lymph-nodes.html         # Lymphatic Drainage & Node activation model
└── README.md
```

## Hosting on GitHub Pages
1. Create a new repository on GitHub (e.g., `lung-lab`) and push all files in this folder to the `main` branch.
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
4. Your site will be live at `https://<your-username>.github.io/lung-lab/`.

## Plugging In Your Custom Scientific Models
Each file inside `simulations/` is self-contained and reads query parameters passed automatically from `index.html` (`?remodel=&acute=&stiff=&nic=`). Replace or extend the `<canvas>` drawing loop in `simulations/airway.html`, `simulations/blood-vessel.html`, or `simulations/lymph-nodes.html` with your own solver or visualization.
