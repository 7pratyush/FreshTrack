# FreshTrack 🍎 | AI-Powered Smart Pantry Tracker

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Azure](https://img.shields.io/badge/Azure_Cognitive_Services-0078D4?style=for-the-badge&logo=microsoft-azure&logoColor=white)
![Open Food Facts](https://img.shields.io/badge/Open_Food_Facts-API-green?style=for-the-badge)

**FreshTrack** is a mobile application designed to reduce household food waste by digitizing pantry inventory. It utilizes **Optical Character Recognition (OCR)** and a custom **Date Parsing Engine** to automatically detect product names and expiration dates from packaging.

## 📱 Demo & Screenshots

| Home Screen | Scanning (OCR) | Manual Entry |
|:---:|:---:|:---:|
| <img src="assets/screenshots/home.jpg" width="200" /> | <img src="assets/screenshots/scan.jpg" width="200" /> | <img src="assets/screenshots/manual.jpg" width="200" /> |

*(Note: Replace the placeholders above with your actual screenshots)*

## 🚀 Key Features

* **Dual-Scan Pipeline:** Seamlessly chains Barcode Scanning (via OpenFoodFacts API) and Expiry Date Scanning (via Azure Vision OCR).
* **Intelligent Date Logic Engine:** A custom algorithm that extracts validity dates from unstructured text, handling formats like "Best Before 12 Months" or "MFG: Jan 2025 / EXP: Feb 2026".
* **Offline Persistence:** Uses `AsyncStorage` to persist inventory data locally, ensuring the app works without a constant internet connection.
* **Duplicate Detection:** Smart hashing prevents accidental double-scanning of the same item.

## 🛠 Tech Stack

* **Frontend:** React Native (Expo)
* **AI/Cloud:** Microsoft Azure Computer Vision (OCR)
* **Data:** Open Food Facts API
* **Storage:** AsyncStorage (Local Persistence)
* **Libraries:** `expo-camera`, `date-fns`, `expo-barcode-scanner`

## 🧠 Technical Highlight: The Date Logic Engine

One of the biggest challenges in this project was parsing non-standard date formats on Indian packaging. I implemented a heuristic algorithm that:
1.  **Extracts Candidates:** Uses Regex to find all date-like strings and duration patterns (e.g., "12 months").
2.  **Sorts Chronologically:** Distinguishes between Manufacturing (past) and Expiry (future) dates.
3.  **Applies Logic:**
    * *If two dates are found:* The later date is strictly classified as Expiry.
    * *If only one date is found:* Checks if it is in the future. If yes -> Expiry. If no -> Checks for duration keywords to calculate the final date.

## 🏁 How to Run Locally

1.  **Clone the Repository**
    ```bash
    git clone [https://github.com/YOUR_USERNAME/FreshTrack.git](https://github.com/YOUR_USERNAME/FreshTrack.git)
    cd FreshTrack
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Run the App**
    ```bash
    npx expo start
    ```

---
*Built by Pratyush Garg*