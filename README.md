# SpendWise — Expense Tracker

A responsive personal finance dashboard built with HTML, CSS and JavaScript. Track income and expenses, review your balance, and view spending by category.

## Features

- Add income and expense transactions
- Automatically calculate balance, total income and total expenses
- Categorize transactions
- Search and filter transaction history
- Delete transactions
- Doughnut chart showing expense categories
- Save data in browser Local Storage
- Responsive layout for desktop and mobile

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- [Chart.js](https://www.chartjs.org/) for the expense chart (loaded via CDN)

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern web browser.
3. Add a transaction using the **Add transaction** button.

No build tools or server are required. An internet connection is needed to load Chart.js from its CDN; the rest of the app runs in your browser.

## Data and privacy

Transactions are stored in Local Storage in the browser you use. They are not sent to a server. Clearing browser site data may remove saved transactions.

## Project structure

```text
expense-tracker/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Future improvements

- Export transactions to CSV
- Monthly budget limits
- Date-range filtering
- Edit existing transactions
- User authentication and cloud sync

## License

This project is available for learning and personal portfolio use.
