// ==============================
// ⚙ Importing Modules
// ==============================
// Use CommonJS require for fs.promises to avoid adding @types/node in this small demo
declare function require(name: string): any;
const fs: any = require("fs").promises;
// Minimal ambient declarations to avoid requiring @types/node for a small demo
declare const console: any;
// Allow compiling without installing readline-sync types for now
declare module "readline-sync";

// ==============================
// 🧾 Savings Interfaces & Class
// ==============================
interface SavingData {
  title: string;
  amount: number;
  date: string;
}

class Saving implements SavingData {
  title: string;
  amount: number;
  date: string;

  constructor(title: string, amount: number) {
    this.title = title;
    this.amount = amount;
    this.date = new Date().toLocaleString();
  }

  toJSON(): SavingData {
    return {
      title: this.title,
      amount: this.amount,
      date: this.date,
    };
  }
}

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
  AddSaving = "6",
  ViewSavings = "7",
  TotalSavings = "8",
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
  private savings: Saving[];

  constructor(filename: string = "expenses.json") {
    this.filename = filename;
    this.expenses = [];
    this.savings = [];
  }

  // 🔹 Load existing expenses from file
  async loadExpenses(): Promise<void> {
    try {
      const data = await fs.readFile(this.filename, "utf-8");
      const parsed = JSON.parse(data);
      // support old format (array of expenses) and new format ({ expenses, savings })
      if (Array.isArray(parsed)) {
        const parsedArr: ExpenseData[] = parsed;
        this.expenses = parsedArr.map((exp) => {
          const e = new Expense(exp.title, exp.amount, exp.category);
          if (exp.date) e.date = exp.date;
          return e;
        });
        this.savings = [];
      } else {
        const parsedObj: { expenses?: ExpenseData[]; savings?: SavingData[] } = parsed;
        this.expenses = (parsedObj.expenses || []).map((exp) => {
          const e = new Expense(exp.title, exp.amount, exp.category);
          if (exp.date) e.date = exp.date;
          return e;
        });
        this.savings = (parsedObj.savings || []).map((s) => {
          const save = new Saving(s.title, s.amount);
          if (s.date) save.date = s.date;
          return save;
        });
      }
    } catch (error) {
      this.expenses = [];
    }
  }

  // 🔹 Save all expenses to file
  async saveExpenses(): Promise<void> {
    const payload = {
      expenses: this.expenses.map((e) => e.toJSON()),
      savings: this.savings.map((s) => s.toJSON()),
    };
    await fs.writeFile(this.filename, JSON.stringify(payload, null, 4));
  }

  // 🔹 Add a new expense
  async addExpense(title: string, amount: number, category: string): Promise<void> {
    const expense = new Expense(title, amount, category);
    this.expenses.push(expense);
    await this.saveExpenses();
    console.log(`✅ Expense '${title}' added successfully!`);
  }

  // 🔹 Add saving
  async addSaving(title: string, amount: number): Promise<void> {
    const saving = new Saving(title, amount);
    this.savings.push(saving);
    await this.saveExpenses();
    console.log(`✅ Saving '${title}' added successfully!`);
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

  // 🔹 Show savings
  showSavings(): void {
    if (this.savings.length === 0) {
      console.log("📂 No savings recorded yet.");
      return;
    }

    console.log("\nYour Savings:\n----------------");
    this.savings.forEach((s, index) =>
      console.log(`${index + 1}. ${s.title} - ₹${s.amount} on ${s.date}`)
    );
  }

  // 🔹 Total savings
  totalSavings(): void {
    const total = this.savings.reduce((sum, s) => sum + s.amount, 0);
    console.log(`\n💰 Total Savings: ₹${total}`);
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
  console.log("6. Add Saving");
  console.log("7. View Savings");
  console.log("8. View Total Savings");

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

      case MenuOption.AddSaving:
        const sTitle = readlineSync.question("Enter saving title: ");
        const sAmount = parseFloat(readlineSync.question("Enter amount (₹): "));
        if (isNaN(sAmount)) {
          console.log("❌ Invalid amount. Please enter a number.");
        } else {
          await tracker.addSaving(sTitle, sAmount);
        }
        break;

      case MenuOption.ViewSavings:
        tracker.showSavings();
        break;

      case MenuOption.TotalSavings:
        tracker.totalSavings();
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