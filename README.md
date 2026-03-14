# Kaasu, Panam, Dhuddu, Money Money! 💰

A digital version of the classic Monopoly game themed around **Tamil Nadu**, featuring local landmarks, railway stations, and utilities.

## 🚀 Features

- **Tamil Nadu Theme**: Properties like Marina Beach, Boat Club, Kancheepuram, and Thanjavur.
- **Local Flavor**: Chance and Community Chest cards inspired by local events (Nalla Naal, Anjara Petti).
- **Digital Banking**: Integrated bank and player management.
- **Responsive Design**: Built with React and Tailwind CSS for a smooth experience.
- **Interactive Board**: Fully functional digital board with token movements.

## 🛠️ Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) (usually comes with Node.js)

## 📥 Getting Started (Running from ZIP)

If you have downloaded this project as a ZIP file, follow these steps to get it running locally:

1. **Extract the ZIP file**:
   Unzip the downloaded folder to a location of your choice on your computer.

2. **Open a Terminal**:
   Navigate to the extracted folder using your terminal or command prompt:
   ```bash
   cd path/to/extracted/folder
   ```

3. **Install Dependencies**:
   Run the following command to install all necessary packages:
   ```bash
   npm install
   ```

4. **Set Up Environment Variables**:
   - Create a `.env` file in the root directory.
   - You can copy the contents from `.env.example`:
     ```bash
     cp .env.example .env
     ```
   - Add your `GEMINI_API_KEY` if you plan to use AI features.

5. **Run the Development Server**:
   Start the app locally:
   ```bash
   npm run dev
   ```

6. **Open the App**:
   Once the server starts, open your browser and navigate to:
   `http://localhost:3000`

## 🏗️ Building for Production

To create an optimized production build:

```bash
npm run build
```

The output will be in the `dist/` folder, which can be served by any static web server.

## 📂 Project Structure

- `src/components/`: Reusable UI components (Board, Phone, Bank, etc.).
- `src/data/`: Game data including property details and cards.
- `src/types.ts`: TypeScript definitions for game state and players.
- `src/utils/`: Helper functions for saving and loading game data.

## 📜 License

This project is for educational and entertainment purposes.

---
*Made with ❤️ for Tamil Nadu.*
