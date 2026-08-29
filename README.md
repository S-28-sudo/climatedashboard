# Global Climate Dashboard

An interactive layout for visualizing historical global climate data, including temperature and humidity trends. It supports AI-powered chatbot features, advanced filtering, full map visualizations, and time-series line charts with a sleek glassmorphic modern UI.

## Features

- **Interactive Climate Map**: Visualizes the average temperatures of different countries using color scaling.
- **Time-Series Chart**: Shows global vs. regional climate trends spanning across multiple dates.
- **Advanced Filtering**: Filter data based on custom date ranges, multi-range temperatures, humditiy values, and regions.
- **AI Assistant**: Interact via an AI-powered conversational bot to ask questions or dynamically control filters. 
- **CSV Data Export**: Easily export your currently filtered datasets.

## Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Install all dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. The app will be available locally, usually at `http://localhost:3000/`.

## Data Input

### Using the Sample Dataset
If no dataset is provided, you can click on the "Load default sample data" button inside the data uploader panel. This dataset is bundled with the application inside `/public/climate_data.csv` and contains realistic climate anomalies dating from Jan 1st 2023 to enable feature previews out of the box.

### Uploading a Custom Dataset
If you have your own data, you can upload it using the built-in uploader interface on the top-left of the application.

Your dataset must conform to standard CSV formatting with the following headers:
- `Date` (e.g., "YYYY-MM-DD")
- `Country`
- `Latitude`
- `Longitude`
- `Temperature`
- `Humidity`

## Technologies
- *React*
- *TypeScript*
- *TailwindCSS* (Glassmorphism + custom gradients)
- *Recharts* + *React Simple Maps* (Visualizations)
- *Google Gemini AI* (Assistant)

Enjoy exploring your climate data!
