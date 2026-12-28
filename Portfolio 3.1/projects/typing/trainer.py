"""Typing speed trainer with live speed and accuracy. Standard library only."""
import random
import time
import tkinter as tk

BG, CARD, ACCENT, TEXT, GOOD = "#12060a", "#23101a", "#e0294f", "#f6e6e9", "#3ddc84"
LINES = [
    "Small steps every day turn into big projects over time.",
    "A good program is easy to read and easy to change.",
    "Test your code early and fix one problem at a time.",
    "Curiosity is a great reason to start building something.",
]


class Trainer(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Typing trainer")
        self.geometry("760x430")
        self.configure(bg=BG)
        self.best, self.line = 0, ""
        tk.Label(self, text="Typing trainer", bg=BG, fg=TEXT, font=("Segoe UI", 26, "bold")).pack(pady=(24, 12))
        row = tk.Frame(self, bg=BG)
        row.pack()
        self.stats = {}
        for i, name in enumerate(("WPM", "Accuracy", "Best WPM")):
            box = tk.Frame(row, bg=CARD, padx=28, pady=10)
            box.grid(row=0, column=i, padx=8)
            self.stats[name] = tk.Label(box, bg=CARD, fg=ACCENT, font=("Segoe UI", 24, "bold"))
            self.stats[name].pack()
            tk.Label(box, text=name, bg=CARD, fg=TEXT).pack()
        self.target = tk.Text(self, height=2, wrap="word", bg=CARD, fg=TEXT, relief="flat",
                              font=("Consolas", 16), padx=14, pady=10)
        self.target.pack(fill="x", padx=30, pady=18)
        self.target.tag_config("good", foreground=GOOD)
        self.target.tag_config("bad", foreground="white", background=ACCENT)
        self.typed = tk.StringVar()
        self.entry = tk.Entry(self, textvariable=self.typed, bg=CARD, fg=TEXT, insertbackground=TEXT,
                              relief="flat", font=("Consolas", 16))
        self.entry.pack(fill="x", padx=30, ipady=8)
        tk.Button(self, text="New sentence (Enter)", command=self.new, bg=ACCENT, fg="white",
                  relief="flat", padx=18, pady=6).pack(pady=18)
        self.bind("<Return>", lambda e: self.new())
        self.new()
        self.typed.trace_add("write", lambda *_: self.check())

    def new(self):
        self.line = random.choice([s for s in LINES if s != self.line])
        self.began, self.done = None, False
        self.target.config(state="normal")
        self.target.delete("1.0", "end")
        self.target.insert("1.0", self.line)
        self.target.config(state="disabled")
        self.entry.config(state="normal")
        self.typed.set("")
        for name, value in (("WPM", 0), ("Accuracy", "100%"), ("Best WPM", self.best)):
            self.stats[name].config(text=value)
        self.entry.focus()

    def check(self):
        text = self.typed.get()
        if not text or self.done:
            return
        self.began = self.began or time.monotonic()
        self.target.tag_remove("good", "1.0", "end")
        self.target.tag_remove("bad", "1.0", "end")
        correct = 0
        for i, (typed, wanted) in enumerate(zip(text, self.line)):
            correct += typed == wanted
            self.target.tag_add("good" if typed == wanted else "bad", f"1.{i}")
        wpm = round(correct / 5 / (max(time.monotonic() - self.began, 1) / 60))
        self.stats["WPM"].config(text=wpm)
        self.stats["Accuracy"].config(text=f"{correct / len(text):.0%}")
        if text == self.line:
            self.done = True
            self.best = max(self.best, wpm)
            self.stats["Best WPM"].config(text=self.best)
            self.entry.config(state="disabled")


if __name__ == "__main__":
    Trainer().mainloop()
