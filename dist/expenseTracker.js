"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require("fs").promises;
var MenuOption;
(function (MenuOption) {
    MenuOption["Add"] = "1";
    MenuOption["View"] = "2";
    MenuOption["Total"] = "3";
    MenuOption["Filter"] = "4";
    MenuOption["Exit"] = "5";
})(MenuOption || (MenuOption = {}));
// ==============================
// 🧩 CLASS DEFINITIONS
// ==============================
class Expense {
    constructor(title, amount, category) {
        this.title = title;
        this.amount = amount;
        this.category = category;
        this.date = new Date().toLocaleString();
    }
    toJSON() {
        return {
            title: this.title,
            amount: this.amount,
            category: this.category,
            date: this.date,
        };
    }
}
// ==============================
// 🧩 EXPENSE TRACKER CLASS
// ==============================
class ExpenseTracker {
    constructor(filename = "expenses.json") {
        this.filename = filename;
        this.expenses = [];
    }
    // 🔹 Load existing expenses from file
    async loadExpenses() {
        try {
            const data = await fs.readFile(this.filename, "utf-8");
            const parsed = JSON.parse(data);
            this.expenses = parsed.map((exp) => {
                const e = new Expense(exp.title, exp.amount, exp.category);
                // preserve original date from file when available
                if (exp.date)
                    e.date = exp.date;
                return e;
            });
        }
        catch (error) {
            this.expenses = [];
        }
    }
    // 🔹 Save all expenses to file
    async saveExpenses() {
        await fs.writeFile(this.filename, JSON.stringify(this.expenses.map((e) => e.toJSON()), null, 4));
    }
    // 🔹 Add a new expense
    async addExpense(title, amount, category) {
        const expense = new Expense(title, amount, category);
        this.expenses.push(expense);
        await this.saveExpenses();
        console.log(`✅ Expense '${title}' added successfully!`);
    }
    // 🔹 Show all expenses
    showExpenses() {
        if (this.expenses.length === 0) {
            console.log("📂 No expenses recorded yet.");
            return;
        }
        console.log("\nYour Expenses:\n----------------");
        this.expenses.forEach((exp, index) => {
            console.log(`${index + 1}. ${exp.title} - ₹${exp.amount} (${exp.category}) on ${exp.date}`);
        });
    }
    // 🔹 Total expense
    totalExpense() {
        const total = this.expenses.reduce((sum, exp) => sum + exp.amount, 0);
        console.log(`\n💰 Total Expense: ₹${total}`);
    }
    // 🔹 Filter by category
    filterByCategory(category) {
        const filtered = this.expenses.filter((exp) => exp.category.toLowerCase() === category.toLowerCase());
        if (filtered.length === 0) {
            console.log("❌ No expenses found for this category.");
            return;
        }
        console.log(`\n📊 Expenses in '${category}' category:`);
        filtered.forEach((exp) => console.log(`- ${exp.title}: ₹${exp.amount} (${exp.date})`));
    }
}
// ==============================
// 🚀 MAIN PROGRAM (Async Loop)
// ==============================
const readlineSync = __importStar(require("readline-sync"));
async function main() {
    const tracker = new ExpenseTracker();
    await tracker.loadExpenses();
    while (true) {
        console.log("\n====== EXPENSE TRACKER ======");
        console.log("1. Add Expense");
        console.log("2. View All Expenses");
        console.log("3. View Total Expense");
        console.log("4. Filter by Category");
        console.log("5. Exit");
        const choice = readlineSync.question("Enter your choice (1-5): ");
        switch (choice) {
            case MenuOption.Add:
                const title = readlineSync.question("Enter expense title: ");
                const amount = parseFloat(readlineSync.question("Enter amount (₹): "));
                const category = readlineSync.question("Enter category: ");
                if (isNaN(amount)) {
                    console.log("❌ Invalid amount. Please enter a number.");
                }
                else {
                    await tracker.addExpense(title, amount, category);
                }
                break;
            case MenuOption.View:
                tracker.showExpenses();
                break;
            case MenuOption.Total:
                tracker.totalExpense();
                break;
            case MenuOption.Filter:
                const filterCat = readlineSync.question("Enter category to filter: ");
                tracker.filterByCategory(filterCat);
                break;
            case MenuOption.Exit:
                console.log("👋 Exiting... Have a great day!");
                return;
            default:
                console.log("❌ Invalid choice! Try again.");
        }
    }
}
main();
