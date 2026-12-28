"""Grade dashboard: record marks and see averages as a chart. Uses only the standard library."""
import sqlite3
import tkinter as tk
from pathlib import Path
from tkinter import messagebox, ttk

BG, CARD, ACCENT, TEXT = "#16070a", "#2a1015", "#e0294f", "#f6e6e9"


class App(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Grade dashboard")
        self.geometry("860x640")
        self.configure(bg=BG)
        self.db = sqlite3.connect(Path(__file__).with_name("grades.db"))
        self.db.execute("CREATE TABLE IF NOT EXISTS marks (id INTEGER PRIMARY KEY, subject TEXT, test TEXT, score REAL, total REAL)")
        style = ttk.Style(self)
        style.theme_use("clam")
        style.configure("Treeview", background=CARD, fieldbackground=CARD, foreground=TEXT, rowheight=28)
        style.configure("Treeview.Heading", background=ACCENT, foreground="white")

        tk.Label(self, text="Grade dashboard", bg=BG, fg=TEXT, font=("Segoe UI", 24, "bold")).pack(anchor="w", padx=20, pady=(16, 4))
        self.summary = tk.Label(self, bg=BG, fg="#ffd23f", font=("Segoe UI", 12))
        self.summary.pack(anchor="w", padx=20)

        form = tk.Frame(self, bg=BG)
        form.pack(fill="x", padx=20, pady=12)
        self.inputs = []
        for i, label in enumerate(("Subject", "Test", "Score", "Out of")):
            tk.Label(form, text=label, bg=BG, fg=TEXT).grid(row=0, column=i, sticky="w")
            entry = tk.Entry(form, bg=CARD, fg=TEXT, insertbackground=TEXT, relief="flat", width=16)
            entry.grid(row=1, column=i, padx=(0, 10), ipady=6)
            self.inputs.append(entry)
        for i, (label, command) in enumerate((("Add mark", self.add), ("Delete", self.delete))):
            tk.Button(form, text=label, command=command, bg=ACCENT, fg="white", relief="flat", padx=14).grid(row=1, column=4 + i, padx=4)

        self.chart = tk.Canvas(self, bg=CARD, height=230, highlightthickness=0)
        self.chart.pack(fill="x", padx=20)
        self.chart.bind("<Configure>", lambda e: self.draw())
        columns = ("Subject", "Test", "Score", "Out of")
        self.table = ttk.Treeview(self, columns=columns, show="headings")
        for column in columns:
            self.table.heading(column, text=column)
            self.table.column(column, width=150)
        self.table.pack(fill="both", expand=True, padx=20, pady=16)
        self.refresh()

    def add(self):
        subject, test, score, total = (e.get().strip() for e in self.inputs)
        try:
            score, total = float(score), float(total)
            if not (subject and test and 0 <= score <= total and total > 0):
                raise ValueError
        except ValueError:
            messagebox.showwarning("Check the details", "Fill every box. The score must be between 0 and the total.")
            return
        with self.db:
            self.db.execute("INSERT INTO marks (subject, test, score, total) VALUES (?, ?, ?, ?)",
                            (subject.title(), test, score, total))
        for entry in self.inputs:
            entry.delete(0, "end")
        self.refresh()

    def delete(self):
        with self.db:
            for item in self.table.selection():
                self.db.execute("DELETE FROM marks WHERE id = ?", (int(item),))
        self.refresh()

    def refresh(self):
        self.table.delete(*self.table.get_children())
        for row in self.db.execute("SELECT * FROM marks ORDER BY id DESC"):
            self.table.insert("", "end", iid=str(row[0]), values=row[1:])
        self.draw()

    def draw(self):
        data = self.db.execute("SELECT subject, 100.0 * SUM(score) / SUM(total) FROM marks GROUP BY subject").fetchall()
        self.chart.delete("all")
        if not data:
            self.summary.config(text="Add a mark to see your averages.")
            return
        best = max(data, key=lambda r: r[1])
        weak = min(data, key=lambda r: r[1])
        self.summary.config(text=f"Strongest: {best[0]} ({best[1]:.0f}%)    Needs work: {weak[0]} ({weak[1]:.0f}%)")
        shown = self.chart.winfo_width()
        width = (shown if shown > 1 else 800) / len(data)
        for i, (subject, percent) in enumerate(data):
            x, top = i * width, 195 - percent * 1.6
            self.chart.create_rectangle(x + width * 0.25, top, x + width * 0.75, 195, fill=ACCENT, width=0)
            self.chart.create_text(x + width / 2, top - 12, text=f"{percent:.0f}%", fill=TEXT)
            self.chart.create_text(x + width / 2, 212, text=subject, fill=TEXT)


if __name__ == "__main__":
    App().mainloop()
