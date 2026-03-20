🧠 MEM_SIM — Memory Management Simulator (Worst Fit)

A visually rich, interactive Web-based Memory Management Simulator that demonstrates how processes are allocated using the Worst Fit algorithm in Operating Systems.

This version features a CRT terminal-inspired UI, real-time stats, and advanced visualization for deeper understanding.

🚀 Features

🧩 Worst Fit Memory Allocation Algorithm

⚙️ Supports:

Fixed Partitioning

Variable Partitioning

📊 Real-time Memory Statistics

📍 Hex Address-Based Memory Visualization

📋 Process Table with Allocation Status

📐 Fragmentation Analysis:

Internal Fragmentation

External Fragmentation

🖥️ Retro CRT Terminal UI with animations

🔄 Reset & Multi-process simulation

🖥️ Project Structure
📁 project-folder
│── index.html     # UI layout (CRT terminal design) :contentReference[oaicite:0]{index=0}
│── style.css      # Styling & retro theme :contentReference[oaicite:1]{index=1}
│── app.js         # Core logic (Worst Fit algorithm) :contentReference[oaicite:2]{index=2}
⚙️ How It Works

Enter:

Process ID

Process Size (KB)

Memory Block Sizes (comma-separated)

Select Partition Mode:

Fixed

Variable

Click Allocate

The system:

Selects the largest available block (Worst Fit)

Allocates memory

Updates memory map

Displays logs and stats

🧮 Worst Fit Algorithm

The Worst Fit strategy allocates a process to the largest available memory block.

Logic:

Traverse all free blocks

Select block with maximum leftover space

Allocate process to that block

✔ Helps reduce small unusable fragments
❌ May lead to large external fragmentation over time

📊 Fragmentation Handling
🔹 Fixed Partitioning

Shows Internal Fragmentation

Extra unused space inside allocated block

🔹 Variable Partitioning

Shows External Fragmentation

Free space exists but not usable efficiently

📈 System Stats (Live)

Total Memory

Free Memory

Used Memory

Number of Processes

🎨 UI Highlights

🟢 CRT terminal aesthetic

🔲 Grid + scanline overlay

💡 Glow effects and animations

📡 Hex memory addressing system

📜 Scrolling system log

🛠️ Technologies Used

HTML5

CSS3 (Advanced UI / Animations)

JavaScript (Vanilla ES6)

▶️ How to Run

Clone the repository:

git clone https://github.com/your-username/mem-sim-worst-fit.git

Open the folder

Run:

open index.html

or double-click index.html

🎯 Learning Outcomes

This project helps you understand:

Worst Fit Allocation Strategy

Memory Partitioning Techniques

Internal vs External Fragmentation

Real-time OS memory behavior

🔮 Future Enhancements

Add First Fit & Best Fit modes

Memory deallocation feature

Compaction simulation

Step-by-step execution mode

Graphical performance comparison

👨‍💻 Author

Karthik Raj

⭐ Support

If you found this useful, consider giving it a ⭐ on GitHub!