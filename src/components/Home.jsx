import { useState, useEffect } from "react";

function Home() {

    const LOGS_KEY = "mental-logs";

    const [mood, setMood] = useState("");
    const [energy, setEnergy] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [inputValue, setInputValue] = useState("");
    const [note, setNote] = useState("");
    const [logs, setLogs] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [editIndex, setEditIndex] = useState(null);

    // 🌬️ Breathing state
    const [phase, setPhase] = useState("idle");
    const [seconds, setSeconds] = useState(0);
    const [isRunning, setIsRunning] = useState(false);

    const phases = ["inhale", "hold1", "exhale", "hold2"];

    useEffect(() => {
        let timer;
        

        if (isRunning) {
            timer = setInterval(() => {
                setSeconds((prev) => {
                    if (prev === 3) {
                        setPhase((current) => {
                            const index = phases.indexOf(current);
                            return phases[(index + 1) % phases.length];
                        });
                        return 0;
                    }
                    return prev + 1;
                });
            }, 1000);
        }
        
        return () => clearInterval(timer);
    }, [isRunning]);
    
    useEffect(() => {
        const saved = localStorage.getItem(LOGS_KEY);
        if (saved) {
            setLogs(JSON.parse(saved));
        }
    }, []);

    const startBreathing = () => {
        if (isRunning) {
            // 🛑 Stop
            setIsRunning(false);
            setPhase("idle");
            setSeconds(0);
        } else {
            // ▶️ Start
            setPhase("inhale");
            setSeconds(0);
            setIsRunning(true);
        }
    };

    const getLabel = () => {
        switch (phase) {
            case "inhale": return "Inhale";
            case "hold1": return "Hold";
            case "exhale": return "Exhale";
            case "hold2": return "Hold";
            default: return "Ready";
        }
    };

    // ✅ Tasks
    const addTask = () => {
        if (inputValue.trim() === "") return;
        if (tasks.length >= 5) return;
        setTasks([...tasks, { text: inputValue, done: false }]);
        setInputValue("");
    };

    const saveEntry = () => {
    const existing = localStorage.getItem(LOGS_KEY);
    const logsData = existing ? JSON.parse(existing) : [];

    if (isEditing && editIndex !== null) {
        // ✏️ UPDATE EXISTING ENTRY
        logsData[editIndex] = {
            ...logsData[editIndex],
            mood,
            energy,
            tasks,
            note,
        };

    } else {
        // ➕ NEW ENTRY
        const today = new Date().toDateString();

        const alreadySaved = logsData.some(
            (log) => new Date(log.date).toDateString() === today
        );

        if (alreadySaved) {
            alert("You already saved an entry today!");
            return;
        }

        logsData.push({
            date: new Date().toISOString(),
            mood,
            energy,
            tasks,
            note,
        });
    }

    localStorage.setItem(LOGS_KEY, JSON.stringify(logsData));
    setLogs(logsData);

    // reset
    setMood("");
    setEnergy(null);
    setTasks([]);
    setNote("");
    setIsEditing(false);
    setEditIndex(null);

    alert(isEditing ? "Updated!" : "Saved!");
};

const deleteEntry = (index) => {
    const updatedLogs = logs.filter((_, i) => i !== index);

    localStorage.setItem(LOGS_KEY, JSON.stringify(updatedLogs));
    setLogs(updatedLogs);
};

const loadEntry = (log, index) => {
    setMood(log.mood);
    setEnergy(log.energy);
    setTasks(log.tasks);
    setNote(log.note);

    setIsEditing(true);
    setEditIndex(index); // 🔥 important

    window.scrollTo({ top: 0, behavior: "smooth" });
};

    return (
        <>
            <div className="grid justify-center">
                <div className="p-10">
                    <div className="flex gap-150">
                        <h1 className="font-main text-5xl text-white">
                            Mental <i className="text-heading">Tracker</i>
                        </h1>
                        <button className="text-white bg-button rounded-base px-4 py-2.5">
                            {new Date().toLocaleDateString("en-US", {
                                weekday: "long",
                                month: "long",
                                day: "numeric",
                            })}
                        </button>
                    </div>
                    <span className="font-text text-text text-md">
                        Hi, How's the focus holding up?
                    </span>
                </div>

                {/* MOOD */}
                <div className="grid gap-5 p-10">
                    <h1 className="uppercase text-text text-xl font-text">
                        how are you feeling?
                    </h1>
                    <div className="flex gap-3">
                        {["Low", "Okay", "Good", "Great"].map((m, i) => (
                            <div
                                key={i}
                                onClick={() => setMood(m)}
                                className={`block w-full p-6 rounded-base cursor-pointer ${mood === m ? "bg-button" : "bg-card hover:bg-button"
                                    }`}
                            >
                                <div className="grid justify-center">
                                    <span className="text-5xl p-5">
                                        {["😣", "🙂", "😌", "😄"][i]}
                                    </span>
                                    <p className="text-black text-2xl text-center font-text">{m}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ENERGY */}
                <div className="grid p-10">
                    <h1 className="uppercase text-text text-xl font-text">
                        energy level
                    </h1>
                    <div className="flex gap-3 p-5 ml-5">
                        {[...Array(10)].map((_, i) => (
                            <div
                                key={i}
                                onClick={() => setEnergy(i + 1)}
                                className={`w-10 h-10 rounded-full cursor-pointer ${energy === i + 1 ? "bg-button" : "bg-card hover:bg-button"
                                    }`}
                            >
                                <h1 className="p-1.5 text-center font-text">{i + 1}</h1>
                            </div>
                        ))}
                    </div>
                </div>

                {/* TASKS */}
                <div className="grid p-10">
                    <h1 className="uppercase text-text text-xl font-text">
                        things that matter today
                    </h1>

                    <div className="flex gap-3 mt-5">
                        <input
                            type="text"
                            placeholder="Add a focus task..."
                            className="bg-card rounded-md p-4 w-full"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && addTask()}
                        />
                        <button
                            onClick={addTask}
                            disabled={tasks.length >= 5}
                            className="disabled:opacity-50 w-1/6 bg-button rounded-base"
                        >
                            + Add
                        </button>
                    </div>

                    <div className="mt-5 grid gap-2">
                        <p className={`text-sm ${tasks.length >= 5 ? "text-red-400" : "text-gray-400"}`}>
                            {tasks.length}/5 tasks
                        </p>

                        {tasks.map((task, index) => (
                            <div key={index} className="flex items-center gap-3 bg-card p-4 rounded-md">
                                <input
                                    type="checkbox"
                                    checked={task.done}
                                    onChange={() => {
                                        const updated = [...tasks];
                                        updated[index].done = !updated[index].done;
                                        setTasks(updated);
                                    }}
                                />
                                <div className="flex justify-between w-full">
                                    <span className={task.done ? "line-through text-gray-400" : "text-white"}>
                                        {task.text}
                                    </span>
                                    <button
                                        onClick={() => setTasks(tasks.filter((_, i) => i !== index))}>
                                        X
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 🌬️ BOX BREATHING */}
                <div className="grid p-10">
                    <h1 className="uppercase text-text text-xl font-text">
                        quick reset
                    </h1>

                    <div className="mt-5 mb-5">
                        <div className="flex bg-card w-full h-60 p-15 rounded-4xl">

                            {/* Circle */}
                            <div
                                onClick={startBreathing}
                                className={`w-30 h-30 flex items-center justify-center rounded-full cursor-pointer transition-all duration-700
                                    ${!isRunning ? "bg-green-200 border border-green-400 shadow-inner" : ""}
                                    ${phase === "inhale" ? "scale-125 bg-green-300" : ""}
                                    ${phase === "exhale" ? "scale-90 bg-green-100" : ""}
                                    ${phase.includes("hold") ? "bg-green-200" : ""}
                                    `}
                            >
                                <span className="font-text text-sm">
                                    {getLabel()} {isRunning ? 4 - seconds : ""}
                                </span>
                            </div>

                            <div className="grid ml-7">
                                <h1 className="text-4xl font-text">Box breathing</h1>
                                <span className="text-gray-500 mb-7 font-text">
                                    Tap to start a 4-4-4-4 session
                                </span>

                                <button onClick={startBreathing} className="w-30 bg-white rounded-base px-4 py-2.5">{isRunning ? "Stop" : "Start"}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* STATS */}
                    <div className="flex gap-3">
                        <div className="bg-card w-full p-10 rounded-xl">
                            <h1 className="text-gray-500 text-5xl mb-3">
                                {tasks.filter(t => t.done).length}
                            </h1>
                            <span className="text-gray-500">Tasks done</span>
                        </div>

                        <div className="bg-card w-full p-10 rounded-xl">
                            <h1 className="text-gray-500 text-5xl mb-3">
                                {tasks.length}
                            </h1>
                            <span className="text-gray-500">Total tasks</span>
                        </div>

                        <div className="bg-card w-full p-10 rounded-xl">
                            <h1 className="text-gray-500 text-5xl mb-3">
                                {energy ?? 0}/10
                            </h1>
                            <span className="text-gray-500">Energy score</span>
                        </div>
                    </div>
                </div>

                {isEditing && (
    <div className="mb-4 p-3 bg-blue-500/20 border border-blue-400 rounded-lg text-blue-300 text-sm">
        ✏️ Editing today's entry
    </div>
)}

                {/* NOTES */}
                <div className="grid p-10">
                    <h1 className="uppercase text-text text-xl mb-5 font-text">
                        end-of-day reflection
                    </h1>
                    <textarea
                        placeholder="What went well today?"
                        className="bg-card p-5 h-50 rounded-xl mb-7"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />
                    <div className="flex justify-end">
                        <button
                            onClick={saveEntry}
                            disabled={!mood || !energy}
                            className="w-40 bg-button rounded-base px-4 py-2.5 disabled:opacity-50"> 
                            {isEditing ? "Update Entry" : "Save"}
                            
                        </button>
                    </div>
                </div>

{/* HISTORY */}
<div className="grid p-10">
    <h1 className="uppercase text-text text-xl mb-5 font-text">
        history
    </h1>

    <div className="grid gap-5">
        {logs
            .slice()
            .reverse()
            .map((log, i) => {
                const realIndex = logs.length - 1 - i;

                return (
                    <div
                        key={i}
                        className="bg-card p-5 rounded-xl shadow-md border border-gray-700"
                    >
                        {/* DATE + TASK COUNT */}
                        <div className="flex justify-between items-center mb-3">
                            <h2 className="text-lg font-semibold text-white">
                                {new Date(log.date).toLocaleDateString("en-US", {
                                    weekday: "long",
                                    month: "short",
                                    day: "numeric",
                                })}
                            </h2>

                            <span className="text-sm text-gray-400">
                                {log.tasks.length} tasks
                            </span>
                        </div>

                        {/* MOOD */}
                        <div className="text-3xl mb-2">
                            {log.mood === "Low" && "😣"}
                            {log.mood === "Okay" && "🙂"}
                            {log.mood === "Good" && "😌"}
                            {log.mood === "Great" && "😄"}
                        </div>

                        {/* ENERGY BAR */}
                        <div className="w-full bg-gray-700 h-2 rounded-full mt-2 mb-3">
                            <div
                                className="bg-green-400 h-2 rounded-full"
                                style={{ width: `${(log.energy || 0) * 10}%` }}
                            />
                        </div>

                        {/* NOTE */}
                        {log.note && (
                            <p className="italic text-black mt-3 border-l-2 border-gray-500 pl-3">
                                {log.note}
                            </p>
                        )}

                        {/* ACTION BUTTONS */}
                        <div className="flex justify-end gap-4 mt-4">
                            <button
                                onClick={() => loadEntry(log, realIndex)}
                                className="text-blue-400 text-sm hover:underline"
                            >
                                Edit
                            </button>

                            <button
                                onClick={() => deleteEntry(realIndex)}
                                className="text-red-400 text-sm hover:underline"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                );
            })}
    </div>
</div>
            </div>
        </>
    );
}

export default Home;