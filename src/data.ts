// All entries below are clearly-labelled SAMPLE content for demonstration until real data sources are connected.
export const SAMPLE_NOTES = [
  { id:'n1', title:'Data Structures — Trees & Graphs (Sample)', subject:'Data Structures', department:'CSE', semester:'3', pages:42, desc:'Sample note set: traversals, BST, Dijkstra with worked examples.' },
  { id:'n2', title:'Digital Electronics — Boolean Algebra (Sample)', subject:'Digital Electronics', department:'ECE', semester:'3', pages:28, desc:'Sample notes on K-maps, logic gates and combinational circuits.' },
  { id:'n3', title:'Engineering Mathematics III (Sample)', subject:'Mathematics', department:'Common', semester:'3', pages:56, desc:'Sample notes: Laplace transforms, Fourier series, PDEs.' },
  { id:'n4', title:'Operating Systems — Scheduling (Sample)', subject:'Operating Systems', department:'CSE', semester:'5', pages:35, desc:'Sample notes: FCFS, SJF, Round Robin, deadlock handling.' },
  { id:'n5', title:'Signals & Systems (Sample)', subject:'Signals', department:'ECE', semester:'4', pages:48, desc:'Sample notes: Fourier/Laplace/Z transforms with examples.' },
  { id:'n6', title:'Thermodynamics Basics (Sample)', subject:'Thermodynamics', department:'MECH', semester:'3', pages:39, desc:'Sample notes: laws, cycles and entropy.' },
]
export const SAMPLE_PAPERS = [
  { id:'q1', title:'Data Structures — Nov 2025 (Sample Paper)', subject:'Data Structures', department:'CSE', semester:'3', year:'2025' },
  { id:'q2', title:'Digital Electronics — Apr 2025 (Sample Paper)', subject:'Digital Electronics', department:'ECE', semester:'3', year:'2025' },
  { id:'q3', title:'Operating Systems — Nov 2024 (Sample Paper)', subject:'Operating Systems', department:'CSE', semester:'5', year:'2024' },
  { id:'q4', title:'Engineering Mathematics III — Apr 2025 (Sample Paper)', subject:'Mathematics', department:'Common', semester:'3', year:'2025' },
  { id:'q5', title:'Signals & Systems — Nov 2025 (Sample Paper)', subject:'Signals', department:'ECE', semester:'4', year:'2025' },
]
export const SAMPLE_INTERNSHIPS = [
  { id:'i1', type:'Internship', title:'Frontend Developer Intern (Sample)', company:'Sample Tech Labs', eligibility:'2nd year+, React basics', deadline:'2026-02-15', location:'Remote (India)', link:'#' },
  { id:'i2', type:'Hackathon', title:'Smart India Hackathon — Internal Round (Sample)', company:'Sample Institute', eligibility:'Teams of 6, any department', deadline:'2026-02-20', location:'On campus', link:'#' },
  { id:'i3', type:'Internship', title:'Embedded Systems Intern (Sample)', company:'Sample IoT Works', eligibility:'ECE/EEE, C programming', deadline:'2026-03-01', location:'Coimbatore', link:'#' },
  { id:'i4', type:'Competition', title:'National Coding Challenge (Sample)', company:'Sample CodeFest', eligibility:'Open to all students', deadline:'2026-03-10', location:'Online', link:'#' },
  { id:'i5', type:'Hackathon', title:'AI for Social Good Hackathon (Sample)', company:'Sample AI Collective', eligibility:'Teams of 2–4', deadline:'2026-03-18', location:'Hybrid', link:'#' },
]
export const SAMPLE_UPDATES = [
  { id:'u1', category:'Announcements', title:'Semester timetable published (Sample)', body:'Sample announcement — replace with your college notice via the campus_announcements table.', date:'2026-01-05' },
  { id:'u2', category:'Events', title:'Technical symposium registrations open (Sample)', body:'Sample event notice for demonstration only.', date:'2026-01-08' },
  { id:'u3', category:'Workshops', title:'Hands-on IoT workshop (Sample)', body:'Sample workshop notice. Bring your laptop; kits provided in this sample scenario.', date:'2026-01-12' },
  { id:'u4', category:'Announcements', title:'Library hours extended during exams (Sample)', body:'Sample academic notice for demonstration only.', date:'2026-01-15' },
]
export const SAMPLE_PROJECTS = [
  { id:'p1', category:'Artificial Intelligence', title:'AI Study Assistant Chatbot (Sample)', desc:'Answer course FAQs using an LLM API with retrieval over notes.', stack:'React, Python, Gemini API', components:'Laptop, API key', difficulty:'Intermediate' },
  { id:'p2', category:'Machine Learning', title:'Attendance Face Recognition (Sample)', desc:'Mark attendance from classroom camera frames.', stack:'Python, OpenCV, scikit-learn', components:'Webcam, Raspberry Pi (optional)', difficulty:'Advanced' },
  { id:'p3', category:'IoT', title:'Smart Classroom Energy Monitor (Sample)', desc:'Track fan/light usage and auto-switch idle loads.', stack:'ESP32, MQTT, React dashboard', components:'ESP32, current sensor, relay module', difficulty:'Intermediate' },
  { id:'p4', category:'Electronics', title:'Solar MPPT Charge Controller (Sample)', desc:'Maximum power point tracking for a small solar panel.', stack:'Embedded C, buck converter design', components:'Solar panel, MOSFETs, MCU', difficulty:'Advanced' },
  { id:'p5', category:'Robotics', title:'Line-Following Delivery Bot (Sample)', desc:'Autonomous bot that follows a path and avoids obstacles.', stack:'Arduino, C++', components:'IR sensors, ultrasonic sensor, motors, chassis', difficulty:'Beginner' },
  { id:'p6', category:'Web Development', title:'College Club Event Portal (Sample)', desc:'Event listings, registrations and certificates.', stack:'React, Supabase, Tailwind', components:'Laptop only', difficulty:'Beginner' },
  { id:'p7', category:'Computer Science', title:'Visual Sorting Algorithm Lab (Sample)', desc:'Interactive visualiser for sorting/searching algorithms.', stack:'TypeScript, Canvas', components:'Laptop only', difficulty:'Beginner' },
]
export const CODING = [
  { lang:'C', topics:['Variables & I/O','Pointers','Structures & Files'], code:'#include <stdio.h>\nint main(){ printf("Hello, GoCampus!\\n"); return 0; }', practice:'Write a program to reverse an array in-place.' },
  { lang:'C++', topics:['OOP Basics','STL Vectors & Maps','Templates'], code:'#include <bits/stdc++.h>\nusing namespace std;\nint main(){ vector<int> v={3,1,2}; sort(v.begin(),v.end()); }', practice:'Find the second largest element using STL.' },
  { lang:'Python', topics:['Lists & Dicts','Functions & OOP','File Handling'], code:'def greet(name):\n    return f"Hello, {name}!"\nprint(greet("Student"))', practice:'Count word frequency in a paragraph.' },
  { lang:'Java', topics:['Classes & Objects','Inheritance','Collections'], code:'public class Main {\n  public static void main(String[] a){ System.out.println("Hello"); }\n}', practice:'Implement a BankAccount class with deposit/withdraw.' },
  { lang:'HTML', topics:['Semantic Tags','Forms','Accessibility'], code:'<main>\n  <h1>GoCampus</h1>\n  <p>Everything Students Need.</p>\n</main>', practice:'Build an accessible signup form.' },
  { lang:'CSS', topics:['Flexbox','Grid','Responsive Design'], code:'.card{ display:flex; gap:1rem; border-radius:1rem; }', practice:'Create a responsive 3-column card grid.' },
  { lang:'JavaScript', topics:['DOM & Events','Async/Await','Fetch API'], code:'const res = await fetch("/api/data");\nconst data = await res.json();', practice:'Build a to-do list with localStorage.' },
]
export const WEEKLY = [ {day:'Mon',hours:2.5},{day:'Tue',hours:3.2},{day:'Wed',hours:1.8},{day:'Thu',hours:4.0},{day:'Fri',hours:3.5},{day:'Sat',hours:5.2},{day:'Sun',hours:2.9} ] // sample chart data
export function downloadSample(title: string, body: string) {
  const blob = new Blob([`${title}\n\n${body}\n\n— Sample file generated by GoCampus for demonstration. Connect Supabase Storage for real PDFs.`], { type: 'text/plain' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = title.replace(/[^a-z0-9]+/gi, '_') + '.txt'; a.click(); URL.revokeObjectURL(a.href)
}
