// ==============================
// ⚙ Importing Modules
// ==============================
// Use CommonJS require for fs.promises to avoid adding @types/node in this small demo
declare function require(name: string): any;
const fs: any = require("fs").promises;
// Minimal ambient declarations to avoid requiring @types/node for a small demo
declare const console: any;

// ==============================
// 🧠 INTERFACES & ENUMS
// ==============================
interface ExpenseData {
  title: string;
  amount: number;
  category: string;
  date: string;
}

enum MenuOption {
  Add = "1",
  View = "2",
  Total = "3",
  Filter = "4",
  Exit = "5",
}

// ==============================
// 🧩 CLASS DEFINITIONS
// ==============================
class Expense implements ExpenseData {
  title: string;
  amount: number;
  category: string;
  date: string;

  constructor(title: string, amount: number, category: string) {
    this.title = title;
    this.amount = amount;
    this.category = category;
    this.date = new Date().toLocaleString();
  }

  toJSON(): ExpenseData {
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
  private filename: string;
  private expenses: Expense[];

  constructor(filename: string = "expenses.json") {
    this.filename = filename;
    this.expenses = [];
  }

  // 🔹 Load existing expenses from file
  async loadExpenses(): Promise<void> {
    try {
      const data = await fs.readFile(this.filename, "utf-8");
      const parsed: ExpenseData[] = JSON.parse(data);
      this.expenses = parsed.map((exp) => {
        const e = new Expense(exp.title, exp.amount, exp.category);
        // preserve original date from file when available
        if (exp.date) e.date = exp.date;
        return e;
      });
    } catch (error) {
      this.expenses = [];
    }
  }

  // 🔹 Save all expenses to file
  async saveExpenses(): Promise<void> {
    await fs.writeFile(
      this.filename,
      JSON.stringify(this.expenses.map((e) => e.toJSON()), null, 4)
    );
  }

  // 🔹 Add a new expense
  async addExpense(title: string, amount: number, category: string): Promise<void> {
    const expense = new Expense(title, amount, category);
    this.expenses.push(expense);
    await this.saveExpenses();
    console.log(`✅ Expense '${title}' added successfully!`);
  }

  // 🔹 Show all expenses
  showExpenses(): void {
    if (this.expenses.length === 0) {
      console.log("📂 No expenses recorded yet.");
      return;
    }

    console.log("\nYour Expenses:\n----------------");
    this.expenses.forEach((exp, index) => {
      console.log(
        `${index + 1}. ${exp.title} - ₹${exp.amount} (${exp.category}) on ${exp.date}`
      );
    });
  }

  // 🔹 Total expense
  totalExpense(): void {
    const total = this.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    console.log(`\n💰 Total Expense: ₹${total}`);
  }

  // 🔹 Filter by category
  filterByCategory(category: string): void {
    const filtered = this.expenses.filter(
      (exp) => exp.category.toLowerCase() === category.toLowerCase()
    );
    if (filtered.length === 0) {
      console.log("❌ No expenses found for this category.");
      return;
    }

    console.log(`\n📊 Expenses in '${category}' category:`);
    filtered.forEach((exp) =>
      console.log(`- ${exp.title}: ₹${exp.amount} (${exp.date})`)
    );
  }
}

// ==============================
// 🚀 MAIN PROGRAM (Async Loop)
// ==============================
import * as readlineSync from "readline-sync";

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
        } else {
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