# 🚀 Fastest Icon Search Engine 🌟

Welcome to the **Fastest Icon Search Engine**, a blazing-fast, serverless yet memory-efficient solution for finding icons from various sources. This project leverages cutting-edge techniques to deliver unparalleled performance in icon search and retrieval.

This project is inspired by [react-icons](https://react-icons.github.io/react-icons)

## 🏎️ Why is it fast?

The whole search runs in your browser on a small binary index. There is no search server.

Measured on 54,921 icons (Node.js on an Apple M1, median of 15 runs):

| | |
|---|---|
| Index download (gzip) | 356 KB |
| Parsing the index | about 60 ms |
| Query `home` / `arrow left` | about 4–5 ms |
| Query `a` or a misspelled word | about 12–15 ms |

Run `npm run bench` to measure your own build. These numbers cover search only, not network time or drawing the icons.

## 🔎 How search works

- Every query word must match an icon's name or a keyword (pack name, variant).
- Results are ordered: exact name, name prefix, whole words, part of a word, keyword only.
- If nothing matches, words are retried with one typo allowed.

## 🛠️ Built With

This project combines expertise from multiple domains:

- **Preact**: A robust UI framework with React API but with way less memory and bundle footprint.
- **Buffers**: Efficiently handle binary data for index compression and parsing.
- **NLP**: Using inverted index search to optimize memory usage and boost performance.
- **Scripting**: Automation and scripting expertise to streamline indexing and processing.
- **GitHub CI/CD**: Automated pipelines for testing, building, and deploying the project seamlessly.

## 🎯 Features

- **Instant search** on a compressed binary index.
- **Copy as SVG or React** with the pack and license credited in the code.
- **Fresh icons**: rebuilt weekly from the upstream repositories.

## 🌱 Early Phases

This project is in its early stages, and I’m actively working to:

- Add support for more icon packs.
- Fix issues and improve performance.

Your feedback and contributions are welcome!

## 🚀 Getting Started

### Prerequisites

- **Node.js**: Required for building and running the project.

### Installation

1. Clone the repository:

```bash
git clone https://github.com/your-username/fastest-icon-search-engine.git
cd fastest-icon-search-engine
```
2. Install dependencies:
```bash
npm i
```

3. Run the project
```bash
npm run dev
```

4. Download icons and build the search index (clones every icon repository):
```bash
node index-icons.js
```

5. Run the tests
```bash
npm test
```

6. Open your browser and explore the fastest icon search engine!

## 🤝 Contributing

Contributions are welcome! Feel free to:

• Report bugs.

• Suggest new icon packs or features.

• Submit pull requests.

## 📝 License

This project is licensed under the MIT License.

## 📧 Contact

Have questions or suggestions? Feel free to reach out:
• GitHub Issues: Open an issue.
