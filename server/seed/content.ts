/**
 * ManguCodes launch content.
 * Written for the club: Kenyan school context, plain language, real code.
 */

export const SEED_VERSION = "2026-12-07-v2";

export type SeedMember = {
  username: string;
  displayName: string;
  bio: string;
  skillLevel: "beginner" | "developing" | "intermediate" | "advanced" | "expert";
  interests: string;
  avatar: string;
  staffRole: "none" | "mentor" | "moderator";
  role: "user" | "admin";
  lessons: number;
  solved: number;
  projects: number;
  posts: number;
};

export const members: SeedMember[] = [
  {
    username: "victor",
    displayName: "Victor",
    bio: "Club president. Systems, C++ and anything that moves on its own. I like machines that do things nobody asked them to.",
    skillLevel: "advanced",
    interests: "Systems, C++, Robotics",
    avatar: "bot",
    staffRole: "mentor",
    role: "admin",
    lessons: 18,
    solved: 9,
    projects: 2,
    posts: 3,
  },
  {
    username: "mariach",
    displayName: "Mariach",
    bio: "Vice president. Machine learning and data. Teach a model once; it teaches a thousand students.",
    skillLevel: "advanced",
    interests: "Python, TensorFlow, Data",
    avatar: "brain",
    staffRole: "mentor",
    role: "user",
    lessons: 15,
    solved: 7,
    projects: 1,
    posts: 2,
  },
  {
    username: "ferguson",
    displayName: "Ferguson",
    bio: "Web lead. Full-stack, React and Node. The best interface is the one you don't notice.",
    skillLevel: "advanced",
    interests: "React, Node, TypeScript",
    avatar: "zap",
    staffRole: "none",
    role: "user",
    lessons: 14,
    solved: 6,
    projects: 2,
    posts: 3,
  },
  {
    username: "xavier",
    displayName: "Xavier",
    bio: "Robotics lead. ESP32, sensors and solder smoke. Solder, code, repeat until it works.",
    skillLevel: "intermediate",
    interests: "Arduino, C, ESP32",
    avatar: "bug",
    staffRole: "none",
    role: "user",
    lessons: 11,
    solved: 5,
    projects: 1,
    posts: 2,
  },
  {
    username: "martin",
    displayName: "Martin",
    bio: "Design lead. UI, motion and shaders. I make the screen feel like it's alive.",
    skillLevel: "advanced",
    interests: "Design, Three.js, GLSL",
    avatar: "gamepad",
    staffRole: "none",
    role: "user",
    lessons: 10,
    solved: 4,
    projects: 1,
    posts: 2,
  },
  {
    username: "ryan",
    displayName: "Ryan",
    bio: "Security lead. Linux, Go and cryptography. Trust is built in code, not in promises.",
    skillLevel: "advanced",
    interests: "Linux, Go, Security",
    avatar: "trophy",
    staffRole: "moderator",
    role: "user",
    lessons: 12,
    solved: 6,
    projects: 1,
    posts: 2,
  },
  {
    username: "wahome",
    displayName: "Wahome",
    bio: "Competitive programming lead. Read the constraints twice. Solve once.",
    skillLevel: "expert",
    interests: "Algorithms, C++, DP",
    avatar: "rocket",
    staffRole: "mentor",
    role: "user",
    lessons: 16,
    solved: 10,
    projects: 0,
    posts: 2,
  },
  {
    username: "francesc",
    displayName: "Francesc",
    bio: "AI lead. Data and automation. Good data beats clever models.",
    skillLevel: "intermediate",
    interests: "Python, Pandas, Keras",
    avatar: "cat",
    staffRole: "none",
    role: "user",
    lessons: 9,
    solved: 3,
    projects: 0,
    posts: 1,
  },
  {
    username: "titus",
    displayName: "Titus",
    bio: "Game dev. Unity, C# and WebGL. Every bug is just an unplanned feature.",
    skillLevel: "developing",
    interests: "Unity, C#, Games",
    avatar: "bird",
    staffRole: "none",
    role: "user",
    lessons: 6,
    solved: 2,
    projects: 0,
    posts: 1,
  },
];

export type SeedLesson = { title: string; slug: string; minutes: number; content: string };
export type SeedPath = {
  title: string;
  slug: string;
  subject: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  description: string;
  objectives: string;
  estHours: number;
  accent: string;
  lessons: SeedLesson[];
};

export const paths: SeedPath[] = [
  {
    title: "Python Foundations",
    slug: "python-foundations",
    subject: "Programming",
    difficulty: "beginner",
    description:
      "Start from zero and finish with a working terminal quiz game. No prior code, no laptop of your own required — the lab machines have everything.",
    objectives:
      "Print and store data, make decisions, repeat work with loops, use lists and dictionaries, write functions, read files, and handle errors.",
    estHours: 5,
    accent: "lime",
    lessons: [
      {
        title: "Hello, terminal",
        slug: "hello-terminal",
        minutes: 20,
        content: `# Hello, terminal

Every program starts with a conversation. You type something; the computer answers. Python is a good language for that conversation because it reads almost like English.

## Run your first line

Open the terminal on a lab machine and type \`python3\`. You will see a prompt with three arrows:

\`\`\`python
>>> print("Jambo, ManguCodes")
Jambo, ManguCodes
\`\`\`

\`print()\` writes text to the screen. The quotes tell Python that this is a **string** — a piece of text, not a command.

## Variables are labelled boxes

A variable stores a value under a name. You do not declare a type; Python works it out.

\`\`\`python
name = "Amani"
form = 2
is_member = True
print(name, "is in Form", form)
\`\`\`

Values have types: \`str\` (text), \`int\` (whole number), \`float\` (decimal), \`bool\` (\`True\`/\`False\`). You can ask:

\`\`\`python
print(type(form))   # <class 'int'>
\`\`\`

## f-strings: the useful part

Put an \`f\` before the quotes and wrap variables in braces.

\`\`\`python
name = "Amani"
score = 42
print(f"{name} scored {score} points")
\`\`\`

You can do arithmetic inside the braces: \`{score * 2}\`.

## Input makes it interactive

\`\`\`python
name = input("What is your name? ")
print(f"Karibu, {name}!")
\`\`\`

\`input()\` always returns a string. If you need a number, convert it: \`age = int(input("Age: "))\`.

## Comments and files

Use \`#\` for a comment — a note for humans that Python ignores. Save your work in a file called \`hello.py\` and run it from the terminal:

\`\`\`bash
python3 hello.py
\`\`\`

## Your turn

Write a program that asks for a name and a favourite technology, then prints:

\`\`\`text
Karibu Amani — your next build is a robotics project.
\`\`\`

**Checkpoint:** you can run a Python file, store text and numbers in variables, and print a sentence using an f-string.`,
      },
      {
        title: "Decisions and loops",
        slug: "decisions-and-loops",
        minutes: 30,
        content: `# Decisions and loops

Programs become useful when they can choose and repeat. That is almost all of programming.

## If, elif, else

\`\`\`python
score = 72

if score >= 80:
    print("Distinction")
elif score >= 60:
    print("Merit")
else:
    print("Keep building")
\`\`\`

Indentation is the syntax. Four spaces inside each block. Python reads the structure from it.

Comparison operators: \`==\` equal, \`!=\` not equal, \`>\`, \`<\`, \`>=\`, \`<=\`. Combine conditions with \`and\`, \`or\`, \`not\`.

\`\`\`python
if score >= 60 and score < 80:
    print("Merit band")
\`\`\`

## For loops

A \`for\` loop walks through a sequence.

\`\`\`python
for i in range(5):
    print("Rep", i)
\`\`\`

\`range(5)\` produces 0, 1, 2, 3, 4 — five numbers, starting at zero. \`range(1, 6)\` gives 1 to 5. \`range(0, 10, 2)\` gives even numbers.

\`\`\`python
total = 0
for n in range(1, 101):
    total = total + n
print(total)   # 5050
\`\`\`

## While loops

Use \`while\` when you do not know how many repetitions you need.

\`\`\`python
secret = 7
guess = 0
while guess != secret:
    guess = int(input("Guess: "))
print("Correct")
\`\`\`

**Warning:** if the condition never becomes false, the loop runs forever. Always change something inside the loop.

## Break and continue

\`break\` leaves the loop early. \`continue\` skips to the next repetition.

\`\`\`python
for n in range(1, 20):
    if n % 2 == 0:
        continue      # skip even numbers
    if n > 15:
        break         # stop after 15
    print(n)
\`\`\`

## FizzBuzz, the classic

Print numbers 1 to 30. Multiples of 3 become "Fizz", multiples of 5 become "Buzz", multiples of both become "FizzBuzz".

\`\`\`python
for n in range(1, 31):
    if n % 15 == 0:
        print("FizzBuzz")
    elif n % 3 == 0:
        print("Fizz")
    elif n % 5 == 0:
        print("Buzz")
    else:
        print(n)
\`\`\`

**Checkpoint:** you can write an if/elif/else chain, loop over a range, and explain why a while loop might never end.`,
      },
      {
        title: "Lists and dictionaries",
        slug: "lists-and-dictionaries",
        minutes: 30,
        content: `# Lists and dictionaries

Real programs handle collections: every member, every score, every sensor reading. Python gives you two workhorses.

## Lists keep order

\`\`\`python
members = ["Victor", "Mariach", "Ferguson"]
print(members[0])       # Victor — indexing starts at 0
print(members[-1])      # Ferguson — last item
print(len(members))     # 3
\`\`\`

Add, remove and change:

\`\`\`python
members.append("Xavier")       # add to the end
members.insert(1, "Martin")    # insert at position 1
members.remove("Mariach")      # remove by value
members[0] = "Victor M."       # replace
\`\`\`

Slicing copies part of a list:

\`\`\`python
print(members[1:3])    # items 1 and 2
print(members[::-1])   # reversed
\`\`\`

Loop with the index when you need it:

\`\`\`python
for i, name in enumerate(members, start=1):
    print(f"{i}. {name}")
\`\`\`

## Dictionaries map keys to values

A list answers "what is at position 3?". A dictionary answers "what is Ferguson's score?".

\`\`\`python
scores = {"Victor": 92, "Mariach": 88, "Ferguson": 95}
print(scores["Ferguson"])       # 95
scores["Xavier"] = 71           # add
scores["Victor"] = 94           # update
print("Ryan" in scores)         # False
\`\`\`

Loop through the pairs:

\`\`\`python
for name, score in scores.items():
    print(f"{name}: {score}")
\`\`\`

Use \`scores.get("Ryan", 0)\` to avoid a crash when a key is missing.

## Lists of dictionaries

This is the shape of almost every API response and database row.

\`\`\`python
projects = [
    {"title": "RoboFarm", "stack": ["Rust", "ROS"], "done": False},
    {"title": "BarakaPay", "stack": ["Go", "Postgres"], "done": True},
]

for project in projects:
    status = "shipped" if project["done"] else "in progress"
    print(f"{project['title']} — {status}")
\`\`\`

## A frequency counter

Count how often each word appears. This pattern appears in interviews, data cleaning and text analysis.

\`\`\`python
words = "the lab the code the build".split()
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1
print(counts)   # {'the': 3, 'lab': 1, 'code': 1, 'build': 1}
\`\`\`

**Checkpoint:** you can build a list, slice it, and store related fields in a dictionary. You can explain when to use each.`,
      },
      {
        title: "Functions that do one thing",
        slug: "functions",
        minutes: 30,
        content: `# Functions that do one thing

A function is a named block of code you can reuse. Good functions have one job and a clear name.

## Define and call

\`\`\`python
def greet(name):
    return f"Karibu, {name}!"

message = greet("Amani")
print(message)
\`\`\`

\`return\` sends a value back to the caller. \`print\` only displays it. A function without \`return\` gives you \`None\`.

## Parameters and defaults

\`\`\`python
def average(numbers):
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)

print(average([70, 82, 91]))   # 81.0
\`\`\`

Default values make optional arguments:

\`\`\`python
def shout(text, times=2):
    return (text.upper() + "! ") * times

print(shout("build"))            # BUILD! BUILD!
print(shout("ship", times=3))    # SHIP! SHIP! SHIP!
\`\`\`

## Scope

Variables created inside a function disappear when it finishes. This is a feature: functions cannot accidentally change each other's work. Pass data in as arguments, get results out as return values.

## Small functions compose

\`\`\`python
def is_even(n):
    return n % 2 == 0

def evens(numbers):
    result = []
    for n in numbers:
        if is_even(n):
            result.append(n)
    return result

print(evens([1, 2, 3, 4, 5, 6]))   # [2, 4, 6]
\`\`\`

## Modules: borrow code

Python ships with a large standard library.

\`\`\`python
import random
import math

dice = random.randint(1, 6)
print(f"You rolled {dice}")
print(math.sqrt(144))   # 12.0
\`\`\`

Install third-party packages with \`pip\`, but the standard library is enough for most of this path.

## Docstrings

A string at the top of a function documents it. Tools and teammates read it.

\`\`\`python
def slugify(title):
    """Turn a title into a URL-safe slug."""
    return title.lower().replace(" ", "-")
\`\`\`

**Checkpoint:** you can write a function with parameters and a return value, call it more than once, and import a module.`,
      },
      {
        title: "Files, JSON and errors",
        slug: "files-json-errors",
        minutes: 30,
        content: `# Files, JSON and errors

Programs that forget everything when they close are toys. Files make your work survive.

## Write a file

\`\`\`python
with open("notes.txt", "w") as f:
    f.write("ManguCodes lab notes\\n")
    f.write("Build what hasn't been built yet.\\n")
\`\`\`

The \`with\` block closes the file automatically, even if something fails. Use mode \`"w"\` to write (it replaces the file) and \`"a"\` to append.

## Read a file

\`\`\`python
with open("notes.txt", "r") as f:
    text = f.read()
print(text)
\`\`\`

For big files, loop line by line:

\`\`\`python
with open("notes.txt") as f:
    for line in f:
        print(line.strip())
\`\`\`

## JSON: data that travels

JSON is the common language between Python, JavaScript, APIs and databases.

\`\`\`python
import json

project = {
    "title": "RoboFarm",
    "stack": ["Rust", "ROS", "OpenCV"],
    "done": False,
    "stars": 12,
}

with open("project.json", "w") as f:
    json.dump(project, f, indent=2)

with open("project.json") as f:
    loaded = json.load(f)

print(loaded["stack"][1])   # ROS
\`\`\`

## Errors are information

Things fail: a missing file, a bad number, a typo. Catch the failures you can handle.

\`\`\`python
try:
    age = int(input("Age: "))
    print(f"Next year you will be {age + 1}")
except ValueError:
    print("Please type a whole number.")
\`\`\`

\`ValueError\` means the value had the wrong form. \`FileNotFoundError\` means the path was wrong. Catch specific errors; a bare \`except:\` hides bugs you need to see.

\`\`\`python
try:
    with open("missing.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("No file yet — starting fresh.")
\`\`\`

## A tiny scoreboard

\`\`\`python
import json

def load_scores():
    try:
        with open("scores.json") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}

def save_scores(scores):
    with open("scores.json", "w") as f:
        json.dump(scores, f, indent=2)

scores = load_scores()
scores["Amani"] = 40
save_scores(scores)
print(scores)
\`\`\`

**Checkpoint:** you can write and read a text file, store a dictionary as JSON, and catch a \`ValueError\`.`,
      },
      {
        title: "Ship it: a terminal quiz game",
        slug: "ship-terminal-quiz",
        minutes: 45,
        content: `# Ship it: a terminal quiz game

Time to combine everything into one small, finished program. This is the first thing you can show someone.

## The brief

Build \`quiz.py\` that:

1. Stores at least five questions with four options and the correct answer.
2. Shuffles the questions so each run is different.
3. Asks one question at a time, accepts A–D, and says whether the answer was right.
4. Tracks the score and prints it at the end with a message.
5. Saves the best score to \`best.json\`.

## Start with data

\`\`\`python
QUESTIONS = [
    {
        "q": "What does HTML stand for?",
        "options": ["HyperText Markup Language", "High Tech Machine Language", "Home Tool Markup Language", "Hyperlink Text Management Language"],
        "answer": "A",
    },
    {
        "q": "Which Python keyword defines a function?",
        "options": ["func", "def", "function", "lambda"],
        "answer": "B",
    },
]
\`\`\`

Keep content separate from logic. Later you can load questions from JSON without touching the game engine.

## Ask one question

\`\`\`python
def ask(question):
    print("\\n" + question["q"])
    for letter, option in zip("ABCD", question["options"]):
        print(f"  {letter}. {option}")
    while True:
        choice = input("Your answer: ").strip().upper()
        if choice in "ABCD":
            return choice == question["answer"]
        print("Type A, B, C or D.")
\`\`\`

The \`while True\` loop keeps asking until the input is valid. Returning a boolean keeps the function easy to test.

## Run the quiz

\`\`\`python
import random

def main():
    questions = QUESTIONS.copy()
    random.shuffle(questions)
    score = 0
    for question in questions:
        if ask(question):
            print("Correct.")
            score += 1
        else:
            print(f"Not quite — the answer was {question['answer']}.")
    print(f"\\nScore: {score}/{len(questions)}")
    if score == len(questions):
        print("Perfect. Go build something harder.")
    elif score >= len(questions) / 2:
        print("Solid. Review the misses and run it again.")
    else:
        print("Every builder starts here. Try again tomorrow.")

if __name__ == "__main__":
    main()
\`\`\`

## Persist the best score

\`\`\`python
import json

def load_best():
    try:
        with open("best.json") as f:
            return json.load(f).get("best", 0)
    except (FileNotFoundError, ValueError):
        return 0

def save_best(score):
    with open("best.json", "w") as f:
        json.dump({"best": score}, f)

best = load_best()
if score > best:
    save_best(score)
    print("New personal best.")
else:
    print(f"Personal best: {best}")
\`\`\`

## Make it yours

Add a timer, a difficulty level, questions about your subject, or a two-player mode. The point is not the quiz — it is finishing something.

## Submit

Run the program three times. Fix any crash you find. Show a friend and watch where they get stuck; that is your next feature.

**Checkpoint:** you have a working program with data, functions, input validation, randomness and a saved file.`,
      },
    ],
  },
  {
    title: "Web Foundations",
    slug: "web-foundations",
    subject: "Web",
    difficulty: "beginner",
    description:
      "Understand how a page travels from a server to a phone, then build a responsive study tracker with HTML, CSS, JavaScript and React.",
    objectives:
      "Explain HTTP, write semantic HTML, lay out pages with flexbox and grid, manipulate the DOM, build a React component with state, and ship a small app.",
    estHours: 6,
    accent: "blue",
    lessons: [
      {
        title: "How the web actually works",
        slug: "how-the-web-works",
        minutes: 20,
        content: `# How the web actually works

When you open a site, a short conversation happens between your phone and a computer somewhere else.

## The request and the response

1. The browser looks up the domain name in DNS — a phone book that turns \`mangucodes.app\` into an IP address.
2. It opens a secure connection (HTTPS) to that server.
3. It sends an **HTTP request**: a method (\`GET\`), a path (\`/learn\`), headers and sometimes a body.
4. The server sends an **HTTP response**: a status code, headers and a body (HTML, JSON, images).

\`\`\`http
GET /api/problems/two-sum HTTP/1.1
Host: mangucodes.app
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json

{"title": "Two Sum", "difficulty": "medium"}
\`\`\`

Status codes tell you what happened: \`200\` OK, \`201\` created, \`400\` bad input, \`401\` not signed in, \`403\` not allowed, \`404\` missing, \`500\` server error.

## The three languages of the frontend

- **HTML** is structure: headings, paragraphs, buttons, forms.
- **CSS** is presentation: colour, spacing, layout, motion.
- **JavaScript** is behaviour: respond to taps, fetch data, update the page.

The browser builds a **DOM** (document object model) from your HTML. JavaScript reads and changes that tree; CSS styles it.

## Open the inspector

On a lab machine, press F12 or right-click → Inspect. The Elements panel shows live HTML; the Console runs JavaScript; the Network panel shows every request the page makes. This is the most useful tool you will use today.

## Static and dynamic

A static site sends the same files to everyone. A dynamic app asks a server for data and renders it. ManguCodes is dynamic: your profile, lessons and progress live in a database, and the app fetches them through an API.

## APIs are just URLs with rules

An API endpoint accepts a request and returns data, usually JSON. Your mobile app talks to the club server through tRPC, which is a typed flavour of the same idea: call a named procedure, get typed data back, never parse HTML.

**Checkpoint:** you can explain DNS, HTTP, status codes and the DOM without notes.`,
      },
      {
        title: "HTML that means something",
        slug: "semantic-html",
        minutes: 30,
        content: `# HTML that means something

HTML is not just boxes. Tags describe meaning, and meaning helps browsers, screen readers and search engines.

## A page skeleton

\`\`\`html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Study Tracker — ManguCodes</title>
    <meta name="description" content="Track revision sessions and see your streak." />
  </head>
  <body>
    <header>
      <nav aria-label="Main">
        <a href="/">Home</a>
        <a href="/sessions">Sessions</a>
      </nav>
    </header>
    <main>
      <h1>Study tracker</h1>
      <p>Log a session. Watch the streak grow.</p>
    </main>
    <footer>ManguCodes · Mang'u High School</footer>
  </body>
</html>
\`\`\`

\`header\`, \`nav\`, \`main\`, \`section\`, \`article\` and \`footer\` describe the role of each region. Use them instead of a pile of \`div\`s.

## Headings are an outline

One \`h1\` per page. \`h2\` for sections, \`h3\` inside them. Do not pick a heading because of its size — that is CSS's job.

## Links and buttons are different

A link navigates somewhere. A button performs an action. Use the right one; keyboards and screen readers depend on it.

\`\`\`html
<a href="/learn/python-foundations">Open the path</a>
<button type="button">Mark complete</button>
\`\`\`

## Forms that people can use

\`\`\`html
<form>
  <label for="subject">Subject</label>
  <input id="subject" name="subject" required />

  <label for="minutes">Minutes</label>
  <input id="minutes" name="minutes" type="number" min="5" max="240" />

  <label for="notes">Notes</label>
  <textarea id="notes" name="notes" rows="4"></textarea>

  <button type="submit">Save session</button>
</form>
\`\`\`

Every input needs a label. \`required\` and \`type\` give the browser enough information to help before JavaScript runs.

## Images and alternative text

\`\`\`html
<img src="robo-farm.jpg" alt="Rover watering a tomato plant in the school greenhouse" />
\`\`\`

Alt text describes the image's purpose. Decorative images use \`alt=""\`.

## Validate

Paste your page into the W3C validator. Fix the errors. It is a fast way to learn the rules.

**Checkpoint:** you can build a page with header/nav/main/footer, correct headings, a labelled form and alt text.`,
      },
      {
        title: "CSS layout without fear",
        slug: "css-layout",
        minutes: 35,
        content: `# CSS layout without fear

CSS gets easier when you stop guessing and learn three ideas: the box model, flexbox and grid.

## The box model

Every element is a box made of content, padding, border and margin.

\`\`\`css
.card {
  width: 320px;
  padding: 20px;
  border: 1px solid #0c0c0d;
  margin: 16px;
}
\`\`\`

By default, \`width\` applies to the content only, so the card is wider than 320px. Set:

\`\`\`css
* { box-sizing: border-box; }
\`\`\`

Now width includes padding and border. Almost every modern project does this.

## Flexbox: one dimension

Use flexbox for a row or a column.

\`\`\`css
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
\`\`\`

- \`justify-content\` places items along the main axis.
- \`align-items\` places them across it.
- \`gap\` spaces them without margin hacks.
- \`flex: 1\` lets an item grow to fill space.

## Grid: two dimensions

Use grid for real layouts.

\`\`\`css
.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

@media (min-width: 720px) {
  .stats { grid-template-columns: repeat(4, 1fr); }
}
\`\`\`

\`1fr\` means one share of the free space. The media query switches to four columns on wider screens.

## Responsive by default

Mobile first: write the small-screen layout, then add complexity with \`min-width\` media queries. Use \`rem\` for type, percentages and \`fr\` for layout, and avoid fixed heights that break when text wraps.

\`\`\`css
body {
  font-size: 16px;
  line-height: 1.6;
}

h1 {
  font-size: clamp(2rem, 8vw, 4rem);
  line-height: 1;
}
\`\`\`

\`clamp(min, preferred, max)\` lets a heading scale without media queries.

## A card that works everywhere

\`\`\`css
.project-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  border: 1px solid #0c0c0d;
  background: #fbf8ef;
}

.project-card a {
  margin-top: auto;
  color: #2f44d8;
}
\`\`\`

\`margin-top: auto\` pushes the link to the bottom, so cards with different text lengths still line up.

**Checkpoint:** you can centre a box with flexbox, build a responsive two-to-four column grid, and explain \`box-sizing\`.`,
      },
      {
        title: "JavaScript in the browser",
        slug: "javascript-browser",
        minutes: 35,
        content: `# JavaScript in the browser

JavaScript makes the page react. Start with the console, then connect it to HTML.

## Values and functions

\`\`\`js
const name = "Amani";
let streak = 3;
streak = streak + 1;

function greet(person) {
  return \`Karibu, \${person}\`;
}

console.log(greet(name));
\`\`\`

Use \`const\` by default; switch to \`let\` only when the value changes. Avoid \`var\`.

## Arrays and objects

\`\`\`js
const sessions = [
  { subject: "Maths", minutes: 40 },
  { subject: "Python", minutes: 25 },
];

const total = sessions.reduce((sum, s) => sum + s.minutes, 0);
console.log(total);   // 65
\`\`\`

\`map\` transforms, \`filter\` selects, \`reduce\` combines. These three cover most data work in a UI.

## Find elements

\`\`\`html
<button id="add">Log session</button>
<p id="count">0 sessions</p>
\`\`\`

\`\`\`js
const button = document.querySelector("#add");
const count = document.querySelector("#count");
let sessions = 0;

button.addEventListener("click", () => {
  sessions += 1;
  count.textContent = \`\${sessions} session\${sessions === 1 ? "" : "s"}\`;
});
\`\`\`

## Fetch data

\`\`\`js
async function loadProblems() {
  try {
    const response = await fetch("/api/problems");
    if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
    const problems = await response.json();
    console.log(problems);
  } catch (error) {
    console.error("Could not load problems", error);
  }
}

loadProblems();
\`\`\`

\`await\` pauses the function until the response arrives; the rest of the page keeps running. Always check \`response.ok\`.

## Events and forms

\`\`\`js
form.addEventListener("submit", (event) => {
  event.preventDefault();          // stop the page reload
  const data = new FormData(form);
  console.log(data.get("subject"));
});
\`\`\`

## Debugging

Use \`console.log\` deliberately, set breakpoints in the Sources panel, and read the first error in the console — later errors are often consequences.

**Checkpoint:** you can select an element, listen for a click, update text, and fetch JSON without freezing the page.`,
      },
      {
        title: "React: components and state",
        slug: "react-components",
        minutes: 40,
        content: `# React: components and state

React lets you describe the UI as a function of data. When the data changes, React updates the screen.

## A component is a function

\`\`\`jsx
function Badge({ children }) {
  return <span className="badge">{children}</span>;
}

function App() {
  return (
    <div>
      <h1>Study tracker</h1>
      <Badge>Week 3</Badge>
    </div>
  );
}
\`\`\`

Components start with a capital letter. \`children\` is whatever you put between the tags.

## Props flow down

\`\`\`jsx
function SessionCard({ subject, minutes }) {
  return (
    <article className="session">
      <h2>{subject}</h2>
      <p>{minutes} minutes</p>
    </article>
  );
}

<SessionCard subject="Python" minutes={30} />
\`\`\`

Props are read-only. A component never changes its own props.

## State with useState

\`\`\`jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      {count} sessions
    </button>
  );
}
\`\`\`

Calling \`setCount\` tells React to re-render with the new value. Never write \`count = count + 1\`.

## Lists need keys

\`\`\`jsx
function SessionList({ sessions }) {
  return (
    <ul>
      {sessions.map((session) => (
        <li key={session.id}>
          {session.subject} — {session.minutes} min
        </li>
      ))}
    </ul>
  );
}
\`\`\`

The key must be stable and unique. Do not use the array index if items can be reordered.

## Forms in React

\`\`\`jsx
function SessionForm({ onAdd }) {
  const [subject, setSubject] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!subject.trim()) return;
    onAdd({ id: Date.now(), subject, minutes: 25 });
    setSubject("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
        placeholder="Subject"
      />
      <button type="submit">Add</button>
    </form>
  );
}
\`\`\`

A controlled input keeps the value in React state, so validation and reset are simple.

## Thinking in components

Split by responsibility, not by line count: a page, a list, an item, a form, a stat. If a component needs to know too much, pass less data or move state up.

**Checkpoint:** you can build a parent with state, render a list with keys, and lift a form submission back to the parent.`,
      },
      {
        title: "Ship it: a study tracker",
        slug: "ship-study-tracker",
        minutes: 50,
        content: `# Ship it: a study tracker

Build a small app that logs revision sessions, stores them in the browser, and shows a weekly total. This is your first shipped web product.

## The brief

- Add a session: subject, minutes, optional note.
- List sessions with newest first.
- Show total minutes today and this week.
- Delete a session.
- Keep data after a refresh with \`localStorage\`.
- Work at 360px wide without horizontal scrolling.

## Data shape

\`\`\`js
{
  id: "1719920000000",
  subject: "Maths",
  minutes: 40,
  note: "Quadratic equations",
  createdAt: "2026-12-03T16:20:00.000Z"
}
\`\`\`

Decide this before writing components. Every screen depends on it.

## Persist with localStorage

\`\`\`jsx
function useSessions() {
  const [sessions, setSessions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sessions") ?? "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("sessions", JSON.stringify(sessions));
  }, [sessions]);

  return [sessions, setSessions];
}
\`\`\`

The lazy initializer runs once. The effect saves after every change.

## Compute the totals

\`\`\`js
const startOfToday = new Date();
startOfToday.setHours(0, 0, 0, 0);

const todayMinutes = sessions
  .filter((s) => new Date(s.createdAt) >= startOfToday)
  .reduce((sum, s) => sum + s.minutes, 0);
\`\`\`

Keep derived values out of state. If it can be calculated from sessions, calculate it.

## Layout

Mobile first: one column, a sticky "Add session" button at the bottom, 16px side padding, 44px tap targets. Use a simple stat row at the top: today, week, streak.

\`\`\`css
.app {
  max-width: 560px;
  margin: 0 auto;
  padding: 16px 16px 96px;
}

.stat-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
\`\`\`

## Test like a user

Add three sessions. Refresh. Delete the middle one. Add a session with zero minutes — what should happen? Fix the edge case.

## Ship it

Push to GitHub, deploy the build to a static host, and open the link on your phone. Ask two classmates to use it for a day. Their confusion is your backlog.

**Checkpoint:** a deployed study tracker with persistent data, totals, delete and a mobile layout.`,
      },
    ],
  },
  {
    title: "Algorithms & Problem Solving",
    slug: "algorithms-starter",
    subject: "Algorithms",
    difficulty: "intermediate",
    description:
      "Learn to read problems like a competitor: constraints first, examples second, code last. Practise the patterns that appear again and again.",
    objectives:
      "Parse input/output specs, estimate Big-O, use two pointers and frequency maps, implement binary search, write memoised recursion, and compete calmly.",
    estHours: 7,
    accent: "ink",
    lessons: [
      {
        title: "Read the problem twice",
        slug: "read-the-problem",
        minutes: 25,
        content: `# Read the problem twice

Most wrong answers are reading mistakes, not coding mistakes. Slow down before you type.

## The four parts of every problem

1. **Input** — what arrives, in what format, and how many times.
2. **Output** — exactly what must be printed, including spacing and newlines.
3. **Constraints** — how large the input can be. This decides the algorithm.
4. **Examples** — concrete proof of the rules.

\`\`\`text
Given n (1 ≤ n ≤ 1000), print the sum of the digits of n.
Input: 4721
Output: 14
\`\`\`

The constraint \`n ≤ 1000\` is small; almost anything works. If it were \`n ≤ 10^18\`, you could not loop over the digits by converting to a string? Actually you could — 18 digits is tiny. The constraint tells you what is safe.

## Work an example by hand

Take \`4721\`:

- 4 + 7 = 11
- 11 + 2 = 13
- 13 + 1 = 14

Write the steps as a table. You just wrote an algorithm.

## Hunt edge cases

- Smallest input: \`n = 0\` or \`n = 1\`.
- Repeated values: \`1111\`.
- Negative numbers, if allowed.
- Maximum size: does your loop finish in time?
- Trailing spaces or newlines in output.

## Estimate before coding

A modern judge runs roughly \`10^8\` simple operations per second. If \`n = 10^5\`, an \`O(n^2)\` loop does \`10^10\` operations — too slow. An \`O(n log n)\` sort is fine.

| n | Safe complexity |
| --- | --- |
| ≤ 10 | O(n!) |
| ≤ 20 | O(2^n) |
| ≤ 1,000 | O(n^2) |
| ≤ 100,000 | O(n log n) |
| ≤ 1,000,000 | O(n) |

## Write the contract

Before coding, write comments:

\`\`\`python
def digit_sum(n: int) -> int:
    """Return the sum of decimal digits of a non-negative integer."""
\`\`\`

Then implement, then test with the examples and the edge cases.

**Checkpoint:** given a problem, you can list input, output, constraints and three edge cases in under two minutes.`,
      },
      {
        title: "Big-O without fear",
        slug: "big-o",
        minutes: 30,
        content: `# Big-O without fear

Big-O describes how work grows as input grows. It is not about seconds; it is about shape.

## Count the loops

\`\`\`python
def total(numbers):
    result = 0
    for n in numbers:      # n iterations
        result += n
    return result
\`\`\`

One loop over \`n\` items → **O(n)**. Double the input, double the work.

\`\`\`python
def pairs(numbers):
    for a in numbers:          # n
        for b in numbers:      # n each
            print(a, b)
\`\`\`

Nested loops → **O(n²)**. Ten times the input, one hundred times the work.

\`\`\`python
def halving(n):
    steps = 0
    while n > 1:
        n = n // 2             # divide by 2 each time
        steps += 1
    return steps
\`\`\`

Halving → **O(log n)**. A million becomes twenty steps.

## Drop the small parts

\`\`\`python
def work(numbers):
    for n in numbers:          # O(n)
        print(n)
    for a in numbers:          # O(n²)
        for b in numbers:
            print(a, b)
\`\`\`

Total: \`O(n + n²)\` → **O(n²)**. The largest term dominates.

Constants disappear too: \`O(2n)\` is \`O(n)\`, \`O(n/2)\` is \`O(n)\`.

## Space matters too

\`\`\`python
def doubled(numbers):
    result = []
    for n in numbers:
        result.append(n * 2)
    return result
\`\`\`

Time O(n), space O(n) — you allocated a second list. In-place algorithms trade clarity for memory.

## Common orders, slowest to fastest

\`O(n!) > O(2^n) > O(n²) > O(n log n) > O(n) > O(log n) > O(1)\`

## A practical habit

Before submitting, ask: what is \`n\`? How many times does my code touch each item? If the answer is "nested", check the constraints again. One pass with a dictionary often replaces a nested loop.

\`\`\`python
# O(n²) — check every pair
def has_duplicate_slow(numbers):
    for i in range(len(numbers)):
        for j in range(i + 1, len(numbers)):
            if numbers[i] == numbers[j]:
                return True
    return False

# O(n) — remember what you have seen
def has_duplicate_fast(numbers):
    seen = set()
    for n in numbers:
        if n in seen:
            return True
        seen.add(n)
    return False
\`\`\`

**Checkpoint:** you can state the time complexity of a simple function and improve one O(n²) solution to O(n).`,
      },
      {
        title: "Arrays and strings",
        slug: "arrays-and-strings",
        minutes: 35,
        content: `# Arrays and strings

Most interview and contest problems are arrays or strings in disguise. Two patterns cover a lot of ground.

## Pattern 1: two pointers

Walk from both ends toward the middle.

\`\`\`python
def is_palindrome(text):
    left, right = 0, len(text) - 1
    while left < right:
        if text[left] != text[right]:
            return False
        left += 1
        right -= 1
    return True
\`\`\`

Time O(n), extra space O(1). Compare with \`text == text[::-1]\`, which is also O(n) time but allocates a reversed copy.

Two pointers also merge sorted lists:

\`\`\`python
def merge(a, b):
    result = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            result.append(a[i]); i += 1
        else:
            result.append(b[j]); j += 1
    result.extend(a[i:])
    result.extend(b[j:])
    return result
\`\`\`

## Pattern 2: frequency map

Count what you have seen, then answer in one pass.

\`\`\`python
def two_sum(numbers, target):
    seen = {}
    for i, n in enumerate(numbers):
        need = target - n
        if need in seen:
            return [seen[need], i]
        seen[n] = i
    return []
\`\`\`

\`two_sum([2, 7, 11, 15], 9)\` returns \`[0, 1]\`. Without the map, you would check every pair: O(n²).

## Strings are sequences

\`\`\`python
word = "Mangu"
print(word[0])       # M
print(word[-1])      # u
print(word[1:3])     # an
print(word.lower())  # mangu
print(word.split())  # ['Mangu']
\`\`\`

Strings are immutable: \`word[0] = "m"\` fails. Build a new string or a list and join it.

\`\`\`python
def reverse_words(sentence):
    return " ".join(reversed(sentence.split()))
\`\`\`

## Sliding window preview

For "longest substring without repeats", keep a window and move its left edge when a duplicate appears:

\`\`\`python
def longest_unique(text):
    last = {}
    left = best = 0
    for right, ch in enumerate(text):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best
\`\`\`

O(n) time, O(alphabet) space.

**Checkpoint:** you can implement palindrome checking, merging and two-sum with the right complexity.`,
      },
      {
        title: "Searching and sorting",
        slug: "searching-sorting",
        minutes: 35,
        content: `# Searching and sorting

Searching is asking where something is. Sorting is putting things in order so searching gets cheap.

## Linear search

\`\`\`python
def find(numbers, target):
    for i, n in enumerate(numbers):
        if n == target:
            return i
    return -1
\`\`\`

O(n). Fine for small or unsorted data.

## Binary search

If the list is sorted, cut the search space in half each time.

\`\`\`python
def binary_search(numbers, target):
    low, high = 0, len(numbers) - 1
    while low <= high:
        mid = (low + high) // 2
        if numbers[mid] == target:
            return mid
        if numbers[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
\`\`\`

O(log n). Ten thousand items need about fourteen comparisons.

**Off-by-one checklist:**

- \`low <= high\` or \`low < high\`? Decide and keep it consistent.
- \`mid + 1\` / \`mid - 1\` avoids an infinite loop.
- The list must be sorted. Prove it before using binary search.

## Binary search on answers

Sometimes you binary search a value, not an index. "What is the smallest capacity that lets all packages ship in D days?" The predicate is monotonic: if capacity works, anything larger works.

\`\`\`python
def can_ship(weights, capacity, days):
    used, current = 1, 0
    for w in weights:
        if w > capacity:
            return False
        if current + w > capacity:
            used += 1
            current = 0
        current += w
    return used <= days
\`\`\`

## Sorting

Python's \`sorted()\` is Timsort: O(n log n), stable, fast on partly sorted data.

\`\`\`python
scores = [("Victor", 92), ("Mariach", 88), ("Ferguson", 95)]
by_score = sorted(scores, key=lambda pair: pair[1], reverse=True)
print(by_score)
\`\`\`

Know the idea of merge sort: split in half, sort each half, merge. It is the cleanest example of divide and conquer.

\`\`\`python
def merge_sort(items):
    if len(items) <= 1:
        return items
    mid = len(items) // 2
    left = merge_sort(items[:mid])
    right = merge_sort(items[mid:])
    return merge(left, right)
\`\`\`

## When to sort

Sort when you need order, when binary search will follow, or when equal items should be adjacent (duplicates, intervals). Sorting costs O(n log n); do not pay it if a hash map answers the question in O(n).

**Checkpoint:** you can write binary search from memory and explain why the input must be sorted.`,
      },
      {
        title: "Recursion and memoisation",
        slug: "recursion-memo",
        minutes: 35,
        content: `# Recursion and memoisation

Recursion solves a problem by solving a smaller version of itself. Memoisation stops it from solving the same thing twice.

## The two rules

1. **Base case:** when the problem is small enough to answer directly.
2. **Recursive case:** call yourself on a smaller input that moves toward the base.

\`\`\`python
def factorial(n):
    if n <= 1:          # base case
        return 1
    return n * factorial(n - 1)
\`\`\`

\`factorial(4)\` → \`4 * factorial(3)\` → \`4 * 3 * factorial(2)\` → \`24\`.

## The call stack

Each call waits for the next one. Too many nested calls cause \`RecursionError\` (default limit ~1000). Python is not optimised for deep recursion; rewrite as a loop when depth is large.

## Fibonacci, the slow way

\`\`\`python
def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)
\`\`\`

\`fib(35)\` makes about 30 million calls because it recomputes the same values. O(2^n).

## Memoisation

Cache answers by input.

\`\`\`python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)
\`\`\`

Now each \`n\` is computed once: O(n) time, O(n) space.

Write the cache by hand once so you understand it:

\`\`\`python
def fib(n, memo=None):
    if memo is None:
        memo = {}
    if n <= 1:
        return n
    if n in memo:
        return memo[n]
    memo[n] = fib(n - 1, memo) + fib(n - 2, memo)
    return memo[n]
\`\`\`

## Bottom-up dynamic programming

Start from the base case and fill a table.

\`\`\`python
def fib(n):
    if n <= 1:
        return n
    prev, current = 0, 1
    for _ in range(2, n + 1):
        prev, current = current, prev + current
    return current
\`\`\`

O(n) time, O(1) space. This is the version to ship.

## Recognising DP

Signals: "number of ways", "minimum cost", "longest/shortest", overlapping subproblems, a choice at each step. Define the state, the transition, the base case, then optimise memory if needed.

**Checkpoint:** you can write recursive Fibonacci, memoise it, and convert it to an iterative solution.`,
      },
      {
        title: "Contest day",
        slug: "contest-day",
        minutes: 30,
        content: `# Contest day

A contest is a reading and decision game under a clock. The best coders are not always the fastest typists.

## Before the clock starts

- Water, paper, pen. Write on paper before you code.
- Skim every problem for two minutes. Note the easy one.
- Check the language template and how input is read.
- Confirm how output must be formatted (newlines matter).

## The first ten minutes

1. Solve the easiest problem first. A guaranteed point is worth more than a half-finished hard one.
2. Read the constraints, not just the story.
3. Write two test cases by hand.
4. Code the simplest correct solution.

## Timeboxing

Give each problem a budget:

| Difficulty | First attempt | Debug budget |
| --- | --- | --- |
| Easy | 10 min | 5 min |
| Medium | 25 min | 10 min |
| Hard | 40 min | 15 min |

When the budget ends, submit what works and move on. You can return later.

## Debugging under pressure

- Print the input exactly as parsed. Most failures are parsing failures.
- Test the smallest case, then the largest.
- Check integer overflow: Python has big integers; C++ and Java do not.
- Re-read the output spec. Extra spaces cause wrong answers.
- If stuck, explain your algorithm out loud. The flaw usually appears.

## Sample I/O harness

\`\`\`python
import sys

def solve(data: str) -> str:
    numbers = list(map(int, data.split()))
    return str(sum(numbers))

if __name__ == "__main__":
    print(solve(sys.stdin.read()))
\`\`\`

Keep \`solve\` pure so you can test it without stdin:

\`\`\`python
assert solve("1 2 3") == "6"
assert solve("10") == "10"
\`\`\`

## After the contest

Read one editorial. Re-solve the problem you missed without looking. Write down the pattern in your own words. That review is where the rating comes from.

## Ethics

Do not share solutions during a live contest. Do not copy code you cannot explain. A rank built on someone else's work teaches you nothing and damages the club's name.

**Checkpoint:** you have a personal contest checklist and a reusable \`solve\` harness.`,
      },
    ],
  },
  {
    title: "AI & Data Basics",
    slug: "ai-basics",
    subject: "AI & Data",
    difficulty: "intermediate",
    description:
      "Understand what machine learning can and cannot do, train a first model on real data, evaluate it honestly, and ship a crop-blight detector concept.",
    objectives:
      "Explain training and inference, clean a small dataset, train and evaluate a classifier, recognise bias and overfitting, and use AI responsibly.",
    estHours: 6,
    accent: "lime",
    lessons: [
      {
        title: "What machine learning is",
        slug: "what-is-ml",
        minutes: 25,
        content: `# What machine learning is

Traditional programs follow rules a human wrote. Machine learning finds rules from examples.

## Rules vs learning

A spam filter written by hand needs hundreds of \`if\` statements. A learned filter sees thousands of labelled emails and discovers which patterns predict spam.

\`\`\`text
Traditional:  data + rules  -> answers
Machine learning: data + answers -> rules
\`\`\`

The "rules" are numbers inside a model. Training adjusts those numbers; inference uses them.

## The vocabulary

- **Feature** — an input measurement (pixel brightness, word count, temperature).
- **Label** — the answer we want to predict (spam/not spam, blight/healthy).
- **Training set** — examples the model learns from.
- **Test set** — examples held back to check whether it generalised.
- **Model** — the function that maps features to predictions.
- **Loss** — a number measuring how wrong the predictions are.
- **Epoch** — one full pass over the training data.

## Three kinds of learning

1. **Supervised** — labelled examples. Predict a number (regression) or a category (classification).
2. **Unsupervised** — find structure without labels: clusters, anomalies, topics.
3. **Reinforcement** — learn by trial and reward: games, robots, routing.

Most school projects are supervised classification.

## A tiny example

Predict whether a plant is healthy from two features: leaf yellowness (0–1) and spots (count).

| Yellowness | Spots | Label |
| --- | --- | --- |
| 0.1 | 0 | healthy |
| 0.8 | 12 | blight |
| 0.2 | 1 | healthy |
| 0.7 | 9 | blight |

A model might learn: \`if yellowness > 0.5 and spots > 5 → blight\`. That is already a decision tree.

## What ML is not

It is not understanding. A model that labels leaves has no idea what a leaf is. It is not magic: bad data produces bad predictions, confidently. It is not free: training and inference cost electricity, time and memory.

## The honest question

Before building a model, ask whether a simple rule would do the job. If three \`if\` statements solve 95% of cases, ship those and spend your time on the data.

**Checkpoint:** you can define feature, label, training set, test set and overfitting in your own words.`,
      },
      {
        title: "Data before models",
        slug: "data-before-models",
        minutes: 35,
        content: `# Data before models

The model is the easy part. Data collection, cleaning and splitting decide whether the result means anything.

## Start in plain Python

\`\`\`python
rows = [
    {"leaf": "A1", "yellow": 0.1, "spots": 0, "label": "healthy"},
    {"leaf": "A2", "yellow": 0.8, "spots": 12, "label": "blight"},
    {"leaf": "A3", "yellow": 0.2, "spots": 1, "label": "healthy"},
    {"leaf": "A4", "yellow": 0.7, "spots": 9, "label": "blight"},
]

blight = [r for r in rows if r["label"] == "blight"]
print(len(blight), "of", len(rows), "leaves are diseased")
\`\`\`

Count before you model. If 95% of your data is one class, a model that always predicts that class is 95% accurate and useless.

## Pandas in five minutes

\`\`\`python
import pandas as pd

df = pd.read_csv("leaves.csv")
print(df.head())
print(df.shape)              # rows, columns
print(df["label"].value_counts())
print(df.isna().sum())       # missing values per column
\`\`\`

Select and transform:

\`\`\`python
features = df[["yellow", "spots"]]
labels = df["label"]

df["spot_ratio"] = df["spots"] / (df["spots"] + 1)
df = df.dropna(subset=["label"])
\`\`\`

## Cleaning checklist

- Missing values: drop, fill with the median, or collect again. Decide and write it down.
- Duplicates: \`df.drop_duplicates()\`.
- Wrong types: numbers stored as text; fix with \`pd.to_numeric\`.
- Outliers: investigate before deleting. A sensor spike may be real.
- Leakage: a column that contains the answer (e.g. \`disease_name\`) will make the model look perfect and useless.

## Split before you look

\`\`\`python
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    features, labels, test_size=0.2, random_state=42, stratify=labels
)
\`\`\`

\`stratify\` keeps the class balance in both sets. \`random_state\` makes the split repeatable. Never tune on the test set; you will fool yourself.

## Document the dataset

Write a short data card: where it came from, how many examples, who collected it, consent, licence, known gaps. Future-you will need it.

**Checkpoint:** you can load a CSV, inspect its shape and missing values, and make a stratified train/test split.`,
      },
      {
        title: "Train your first model",
        slug: "first-model",
        minutes: 40,
        content: `# Train your first model

Scikit-learn gives you a consistent recipe: create, fit, predict, score.

## The dataset

We will use the iris dataset — 150 flowers, four measurements, three species. It is small, clean and built into scikit-learn.

\`\`\`python
from sklearn.datasets import load_iris

iris = load_iris()
X = iris.data        # 150 rows x 4 features
y = iris.target      # 0, 1, 2
print(iris.feature_names)
print(iris.target_names)
\`\`\`

## Split

\`\`\`python
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
\`\`\`

## Choose a baseline

Start simple. A decision tree is readable; a k-nearest-neighbours classifier is almost assumption-free.

\`\`\`python
from sklearn.tree import DecisionTreeClassifier

model = DecisionTreeClassifier(max_depth=3, random_state=42)
model.fit(X_train, y_train)

predictions = model.predict(X_test)
print(predictions)
\`\`\`

## Score

\`\`\`python
from sklearn.metrics import accuracy_score

accuracy = accuracy_score(y_test, predictions)
print(f"Accuracy: {accuracy:.2%}")
\`\`\`

Accuracy is the fraction of correct predictions. It is a start, not the whole story.

## Compare models

\`\`\`python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.linear_model import LogisticRegression

candidates = {
    "tree": DecisionTreeClassifier(max_depth=3, random_state=42),
    "knn": KNeighborsClassifier(n_neighbors=5),
    "logistic": LogisticRegression(max_iter=200),
}

for name, candidate in candidates.items():
    candidate.fit(X_train, y_train)
    score = candidate.score(X_test, y_test)
    print(f"{name}: {score:.2%}")
\`\`\`

## Cross-validation

One split can be lucky. K-fold cross-validation rotates the test set.

\`\`\`python
from sklearn.model_selection import cross_val_score

scores = cross_val_score(DecisionTreeClassifier(max_depth=3), X, y, cv=5)
print(scores)
print(f"Mean: {scores.mean():.2%}")
\`\`\`

## Save and load

\`\`\`python
import joblib

joblib.dump(model, "iris-tree.joblib")
loaded = joblib.load("iris-tree.joblib")
print(loaded.predict([[5.1, 3.5, 1.4, 0.2]]))
\`\`\`

## Your turn

Swap in a dataset you care about: exam scores, rainfall, football results. Keep the recipe, change the data. A model is only as meaningful as its features.

**Checkpoint:** you can train, evaluate and save a classifier, and explain what accuracy does not tell you.`,
      },
      {
        title: "Overfitting, bias and honest evaluation",
        slug: "evaluation",
        minutes: 35,
        content: `# Overfitting, bias and honest evaluation

A model that scores 100% on training data and 60% on test data has memorised, not learned.

## Overfitting

Signals: training accuracy much higher than test accuracy; the model is very complex; tiny changes in input flip the prediction.

Cures: more data, simpler model, regularisation, early stopping, dropout (for neural networks), cross-validation.

\`\`\`python
for depth in [1, 2, 3, 5, 10, None]:
    model = DecisionTreeClassifier(max_depth=depth, random_state=42)
    train = cross_val_score(model, X_train, y_train, cv=5).mean()
    test = cross_val_score(model, X_test, y_test, cv=5).mean()
    print(f"depth={depth}: train={train:.2f} test={test:.2f}")
\`\`\`

Watch the gap. As depth grows, training score rises while test score eventually falls.

## Underfitting

Both scores are low. The model is too simple or the features do not contain the signal. Add better features before adding complexity.

## The confusion matrix

For two classes, four outcomes:

|  | Predicted healthy | Predicted blight |
| --- | --- | --- |
| Actually healthy | True negative | False positive |
| Actually blight | False negative | True positive |

\`\`\`python
from sklearn.metrics import confusion_matrix, classification_report

print(confusion_matrix(y_test, predictions))
print(classification_report(y_test, predictions))
\`\`\`

## Precision and recall

- **Precision** = of the leaves we flagged, how many were really diseased? High precision means few false alarms.
- **Recall** = of the diseased leaves, how many did we catch? High recall means few missed cases.

\`\`\`text
precision = TP / (TP + FP)
recall    = TP / (TP + FN)
\`\`\`

For crop disease, a missed disease (false negative) may cost the harvest; a false alarm costs a second look. Choose the trade-off deliberately.

## Bias

Bias is not only a statistical term. A model trained only on leaves from one greenhouse may fail in another. A face detector trained on one skin tone fails on others. Ask: who is in the data, who is missing, and who bears the cost of a wrong prediction?

## Report honestly

Include dataset size, split, metric, baseline, confusion matrix and known limitations. "98% accuracy" without context is marketing, not science.

**Checkpoint:** you can explain overfitting, read a confusion matrix, and choose precision or recall for a real situation.`,
      },
      {
        title: "AI with a conscience",
        slug: "responsible-ai",
        minutes: 25,
        content: `# AI with a conscience

AI tools are now part of schoolwork and software. Using them well is a skill; using them carelessly is a risk to you and to others.

## Hallucinations

Language models predict plausible text. They can invent a citation, a function name or a historical date with total confidence. Treat every factual claim as a draft:

- Verify names, numbers and quotes against a primary source.
- Run generated code before trusting it.
- Ask "where would I check this?" before you paste.

## Privacy

Never paste someone else's personal data into a chatbot: phone numbers, medical details, private messages, photos of minors. Once data leaves your device, you cannot take it back.

Use synthetic or anonymised examples when learning. If you would not pin it on the school noticeboard, do not paste it.

## Attribution

If a tool wrote part of your code or essay, say so. Submitting generated work as entirely your own is dishonest and, in a contest, a disqualification.

A useful rule: AI can help you think, but it cannot hold your integrity for you.

## Bias and access

Models learn from the internet, which over-represents some languages, places and perspectives. Swahili, Sheng and local context are under-represented. Test tools on your own context and report failures; that feedback is valuable.

## Security

Prompt injection: a web page or document can contain hidden instructions that hijack an AI agent. Never give an agent credentials it does not need, and review actions before they touch money, accounts or other people's data.

## A personal policy

Write five lines you can defend:

1. I use AI for explanations, drafts and debugging — not for submitting work I cannot explain.
2. I verify every fact and run every line of code.
3. I never paste private data about myself or others.
4. I disclose AI help when it matters.
5. I keep the final judgement human.

**Checkpoint:** you have a personal AI use policy and can spot a hallucinated citation.`,
      },
      {
        title: "Ship it: crop blight detector",
        slug: "ship-crop-detector",
        minutes: 45,
        content: `# Ship it: crop blight detector

The club's flagship AI project: a phone or ESP32 camera that flags diseased crop leaves in the school greenhouse. This lesson is the plan; the hardware build happens in the lab.

## The problem

By the time blight is visible across a bed, it has spread. An early warning on a few leaves saves the harvest. A student can walk the greenhouse with a phone; a rover can do it later.

## The pipeline

\`\`\`text
camera image -> resize 224x224 -> model -> blight / healthy -> alert + location
\`\`\`

## Step 1: collect a real dataset

- 300+ images per class, taken in the actual greenhouse.
- Vary light: morning, midday, shade, flash.
- Vary angle, distance and background.
- Label with a clear rule: "blight" means visible lesions or yellowing consistent with the reference photos.
- Get a teacher or gardener to verify a sample.

Store images in folders \`blight/\` and \`healthy/\`, plus a CSV with filename, label, date and location.

## Step 2: train a small model

Transfer learning beats training from scratch on a small dataset.

\`\`\`python
import tensorflow as tf

base = tf.keras.applications.MobileNetV2(
    input_shape=(224, 224, 3),
    include_top=False,
    weights="imagenet",
)
base.trainable = False

model = tf.keras.Sequential([
    base,
    tf.keras.layers.GlobalAveragePooling2D(),
    tf.keras.layers.Dropout(0.2),
    tf.keras.layers.Dense(1, activation="sigmoid"),
])

model.compile(
    optimizer="adam",
    loss="binary_crossentropy",
    metrics=["accuracy"],
)

train = tf.keras.utils.image_dataset_from_directory(
    "data/train", image_size=(224, 224), batch_size=32
)
val = tf.keras.utils.image_dataset_from_directory(
    "data/val", image_size=(224, 224), batch_size=32
)

model.fit(train, validation_data=val, epochs=8)
\`\`\`

## Step 3: evaluate like a scientist

- Hold out a test folder from a different week.
- Report accuracy, precision, recall and a confusion matrix.
- Test on blurry, dark and partially hidden leaves.
- Ask: would a gardener trust this alert?

## Step 4: convert for the edge

\`\`\`python
converter = tf.lite.TFLiteConverter.from_keras_model(model)
converter.optimizations = [tf.lite.Optimize.DEFAULT]
tflite_model = converter.convert()
open("blight.tflite", "wb").write(tflite_model)
\`\`\`

Quantisation shrinks the model from tens of megabytes to a few, so it can run on a phone or an ESP32 with a camera module.

## Step 5: build the alert

Start simple: a phone app that takes a photo and shows "Likely blight — check bed 3". Add GPS or a bed label. Only then consider a rover.

## Step 6: deploy and monitor

Log every prediction with its confidence. Review false positives weekly. Retrain with new images. A model in the field is a living system, not a one-off assignment.

## Ethics and safety

- Do not spray pesticide based on a model alone; a human confirms.
- Do not photograph people or neighbouring plots without permission.
- Publish the limitations with the model card.

**Checkpoint:** a trained model, an honest evaluation report, a converted TFLite file, and a one-screen demo.`,
      },
    ],
  },
];

export type SeedProblem = {
  title: string;
  slug: string;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  statement: string;
  inputSpec: string;
  outputSpec: string;
  constraints: string;
  examples: string;
  hints: string;
  testCases: Array<[string, string]>;
  contestSlug?: string;
};

export const problems: SeedProblem[] = [
  {
    title: "Hello, Mangu",
    slug: "hello-mangu",
    topic: "Basics",
    difficulty: "easy",
    statement:
      "Read a member's name from input and greet them in the club style: print `Karibu, {name}!` on a single line.",
    inputSpec: "One line containing a name (letters and spaces).",
    outputSpec: "One line: `Karibu, {name}!`",
    constraints: "1 ≤ length of name ≤ 50",
    examples: 'Input:\nAmani\n\nOutput:\nKaribu, Amani!',
    hints: "In Python, `input()` reads the line. Use an f-string to join the greeting.",
    testCases: [
      ["Amani", "Karibu, Amani!"],
      ["Victor", "Karibu, Victor!"],
      ["Mary Wanjiku", "Karibu, Mary Wanjiku!"],
    ],
    contestSlug: "lab-sprint-01",
  },
  {
    title: "Sum of Digits",
    slug: "sum-of-digits",
    topic: "Loops",
    difficulty: "easy",
    statement:
      "Given a non-negative integer n, print the sum of its decimal digits. For example, 4721 → 4 + 7 + 2 + 1 = 14.",
    inputSpec: "One line with a single non-negative integer n.",
    outputSpec: "One line with the digit sum.",
    constraints: "0 ≤ n ≤ 10^9",
    examples: "Input:\n4721\n\nOutput:\n14",
    hints: "You can loop with `n % 10` and `n // 10`, or convert to a string and sum the characters.",
    testCases: [
      ["4721", "14"],
      ["0", "0"],
      ["999", "27"],
      ["1000000000", "1"],
    ],
    contestSlug: "lab-sprint-01",
  },
  {
    title: "FizzBuzz Lab",
    slug: "fizzbuzz-lab",
    topic: "Loops",
    difficulty: "easy",
    statement:
      "Print the numbers 1 to n, one per line. For multiples of 3 print Fizz; for multiples of 5 print Buzz; for multiples of both print FizzBuzz.",
    inputSpec: "One integer n.",
    outputSpec: "n lines, each a number, Fizz, Buzz or FizzBuzz.",
    constraints: "1 ≤ n ≤ 100",
    examples: "Input:\n5\n\nOutput:\n1\n2\nFizz\n4\nBuzz",
    hints: "Check the both-multiples case first, or use `n % 15 == 0`.",
    testCases: [
      ["5", "1\n2\nFizz\n4\nBuzz"],
      ["15", "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz"],
      ["1", "1"],
    ],
    contestSlug: "lab-sprint-01",
  },
  {
    title: "Count the Vowels",
    slug: "count-vowels",
    topic: "Strings",
    difficulty: "easy",
    statement:
      "Count how many vowels (a, e, i, o, u — uppercase or lowercase) appear in a sentence.",
    inputSpec: "One line of text.",
    outputSpec: "One integer: the number of vowels.",
    constraints: "0 ≤ length ≤ 1000",
    examples: "Input:\nManguCodes builds the future\n\nOutput:\n9",
    hints: "Lowercase the text, then loop and check membership in the string \"aeiou\".",
    testCases: [
      ["ManguCodes builds the future", "9"],
      ["xyz", "0"],
      ["AEIOU", "5"],
    ],
    contestSlug: "build-night-strings",
  },
  {
    title: "Palindrome Check",
    slug: "palindrome-check",
    topic: "Strings",
    difficulty: "easy",
    statement:
      "A palindrome reads the same forwards and backwards. Given a word, print YES if it is a palindrome, otherwise NO. Ignore case.",
    inputSpec: "One word without spaces.",
    outputSpec: "YES or NO.",
    constraints: "1 ≤ length ≤ 1000",
    examples: "Input:\nLevel\n\nOutput:\nYES",
    hints: "Compare the word with its reverse, or use two pointers moving inward.",
    testCases: [
      ["Level", "YES"],
      ["mangu", "NO"],
      ["a", "YES"],
      ["Racecar", "YES"],
    ],
    contestSlug: "build-night-strings",
  },
  {
    title: "Reverse the Words",
    slug: "reverse-words",
    topic: "Strings",
    difficulty: "medium",
    statement:
      "Given a sentence, reverse the order of its words while keeping each word intact. Words are separated by single spaces.",
    inputSpec: "One line with at least one word.",
    outputSpec: "The words in reverse order, separated by single spaces.",
    constraints: "1 ≤ number of words ≤ 100",
    examples: "Input:\nbuild the future\n\nOutput:\nfuture the build",
    hints: "Split on spaces, reverse the list, then join with single spaces.",
    testCases: [
      ["build the future", "future the build"],
      ["ManguCodes", "ManguCodes"],
      ["one two three four", "four three two one"],
    ],
    contestSlug: "build-night-strings",
  },
  {
    title: "Two Sum",
    slug: "two-sum",
    topic: "Arrays",
    difficulty: "medium",
    statement:
      "Given a list of integers and a target, find two different positions whose values add up to the target. Print the two positions in increasing order (0-based). Exactly one answer exists.",
    inputSpec: "Line 1: n and target. Line 2: n integers.",
    outputSpec: "Two integers: the positions, smaller first.",
    constraints: "2 ≤ n ≤ 100,000; values fit in 32-bit integers",
    examples: "Input:\n4 9\n2 7 11 15\n\nOutput:\n0 1",
    hints: "Store each value's position in a dictionary as you scan. Look for `target - value`.",
    testCases: [
      ["4 9\n2 7 11 15", "0 1"],
      ["3 6\n3 2 4", "1 2"],
      ["2 6\n3 3", "0 1"],
    ],
    contestSlug: "algorithms-open",
  },
  {
    title: "Binary Search",
    slug: "binary-search",
    topic: "Searching",
    difficulty: "medium",
    statement:
      "Given a sorted list of distinct integers and a target, print the 0-based position of the target, or -1 if it is absent. Your solution should run in O(log n).",
    inputSpec: "Line 1: n and target. Line 2: n sorted integers.",
    outputSpec: "The position, or -1.",
    constraints: "1 ≤ n ≤ 100,000",
    examples: "Input:\n5 7\n1 3 5 7 9\n\nOutput:\n3",
    hints: "Keep `low` and `high`. Compare the middle value and discard half the list.",
    testCases: [
      ["5 7\n1 3 5 7 9", "3"],
      ["5 4\n1 3 5 7 9", "-1"],
      ["1 42\n42", "0"],
    ],
    contestSlug: "algorithms-open",
  },
  {
    title: "Valid Brackets",
    slug: "valid-brackets",
    topic: "Stacks",
    difficulty: "medium",
    statement:
      "Given a string containing only the characters ()[]{}, decide whether every opening bracket is closed by the matching type in the correct order. Print YES or NO.",
    inputSpec: "One line with the bracket string.",
    outputSpec: "YES if balanced, otherwise NO.",
    constraints: "1 ≤ length ≤ 100,000",
    examples: "Input:\n{[()]}\n\nOutput:\nYES",
    hints: "Use a stack. Push openings; on a closing bracket, check the top matches.",
    testCases: [
      ["{[()]}", "YES"],
      ["([)]", "NO"],
      ["()[]{}", "YES"],
      ["(", "NO"],
    ],
    contestSlug: "algorithms-open",
  },
  {
    title: "Merge Sorted Arrays",
    slug: "merge-sorted-arrays",
    topic: "Arrays",
    difficulty: "medium",
    statement:
      "You are given two sorted lists. Merge them into one sorted list without using a built-in sort. Print the merged values separated by single spaces.",
    inputSpec: "Line 1: n and m. Line 2: n integers. Line 3: m integers.",
    outputSpec: "n + m integers in sorted order, space separated.",
    constraints: "0 ≤ n, m ≤ 100,000",
    examples: "Input:\n3 2\n1 4 7\n2 3\n\nOutput:\n1 2 3 4 7",
    hints: "Keep one index per list. Compare the front values and append the smaller.",
    testCases: [
      ["3 2\n1 4 7\n2 3", "1 2 3 4 7"],
      ["2 3\n1 2\n3 4 5", "1 2 3 4 5"],
      ["0 1\n\n9", "9"],
    ],
    contestSlug: "algorithms-open",
  },
  {
    title: "Fibonacci Memo",
    slug: "fibonacci-memo",
    topic: "Dynamic Programming",
    difficulty: "hard",
    statement:
      "Print the n-th Fibonacci number, where F(0) = 0, F(1) = 1, and F(n) = F(n-1) + F(n-2). The answer can be large; Python handles big integers automatically.",
    inputSpec: "One integer n.",
    outputSpec: "F(n) on a single line.",
    constraints: "0 ≤ n ≤ 100",
    examples: "Input:\n10\n\nOutput:\n55",
    hints: "Iterative bottom-up is O(n) time and O(1) space. Memoised recursion also works.",
    testCases: [
      ["10", "55"],
      ["0", "0"],
      ["30", "832040"],
    ],
  },
  {
    title: "Prime Sieve",
    slug: "prime-sieve",
    topic: "Math",
    difficulty: "hard",
    statement:
      "Count how many prime numbers are less than or equal to n. Use an efficient sieve for large n.",
    inputSpec: "One integer n.",
    outputSpec: "The number of primes ≤ n.",
    constraints: "0 ≤ n ≤ 2,000,000",
    examples: "Input:\n10\n\nOutput:\n4",
    hints: "The Sieve of Eratosthenes marks multiples starting at p*p. Count the unmarked numbers.",
    testCases: [
      ["10", "4"],
      ["2", "1"],
      ["1", "0"],
      ["100", "25"],
    ],
  },
];

export type SeedContest = {
  title: string;
  slug: string;
  description: string;
  rules: string;
  startsInDays: number;
  durationHours: number;
  status: "scheduled" | "running" | "ended" | "cancelled";
};

export const contests: SeedContest[] = [
  {
    title: "Lab Sprint 01 — Loops & Logic",
    slug: "lab-sprint-01",
    description:
      "The first internal sprint of the term. Three beginner-friendly problems on loops, digits and greetings. Come with a charged laptop or use a lab machine.",
    rules:
      "1. Work alone.\n2. You may use the language reference, not another person's solution.\n3. Submit from the problem page before the timer ends.\n4. Ties are broken by total points, then by submission time.",
    startsInDays: 4,
    durationHours: 26,
    status: "scheduled",
  },
  {
    title: "Algorithms Open — Term 3",
    slug: "algorithms-open",
    description:
      "The club's open algorithm contest: arrays, binary search, stacks and merging. Open to every member, Form 1 to Form 4.",
    rules:
      "1. Individual entry.\n2. No AI assistants during the live window.\n3. Standings are published after mentor review.\n4. Any copied solution is disqualified.",
    startsInDays: -21,
    durationHours: 26,
    status: "ended",
  },
  {
    title: "Build Night: Strings",
    slug: "build-night-strings",
    description:
      "A relaxed evening contest on strings — vowels, palindromes and word order. Beginner-friendly; snacks in the lab.",
    rules:
      "1. Teams of up to two.\n2. Any language.\n3. Submit before 8:00 PM.\n4. Explain your solution to a mentor to claim the points.",
    startsInDays: 18,
    durationHours: 3,
    status: "scheduled",
  },
];

export type SeedStanding = { displayName: string; rank: number; solved: number; points: number };
export const standings: Record<string, SeedStanding[]> = {
  "algorithms-open": [
    { rank: 1, displayName: "Wahome", solved: 3, points: 300 },
    { rank: 2, displayName: "Victor", solved: 2, points: 220 },
    { rank: 3, displayName: "Mariach", solved: 2, points: 190 },
    { rank: 4, displayName: "Ryan", solved: 2, points: 150 },
    { rank: 5, displayName: "Ferguson", solved: 1, points: 100 },
    { rank: 6, displayName: "Xavier", solved: 1, points: 80 },
    { rank: 7, displayName: "Francesc", solved: 1, points: 60 },
    { rank: 8, displayName: "Titus", solved: 0, points: 30 },
  ],
};

export type SeedEvent = {
  title: string;
  slug: string;
  description: string;
  kind: "workshop" | "meeting" | "hackathon" | "competition" | "showcase";
  startsInDays: number;
  startHour: number;
  durationHours: number;
  location: string;
  capacity: number;
  status: "scheduled" | "done" | "cancelled";
};

export const events: SeedEvent[] = [
  {
    title: "Open Build Session",
    slug: "tuesday-lab-open-build",
    description:
      "Bring whatever you are building. Mentors circulate, the projector is free, and the last twenty minutes are demos.",
    kind: "meeting",
    startsInDays: 2,
    startHour: 16,
    durationHours: 2,
    location: "Computer Lab, Science Block",
    capacity: 40,
    status: "scheduled",
  },
  {
    title: "Git & GitHub Workshop",
    slug: "git-github-workshop",
    description:
      "From `git init` to your first pull request. Bring a laptop if you have one; lab machines are set up with Git and VS Code.",
    kind: "workshop",
    startsInDays: 7,
    startHour: 16,
    durationHours: 2,
    location: "Computer Lab, Science Block",
    capacity: 30,
    status: "scheduled",
  },
  {
    title: "Robotics Open Lab",
    slug: "robotics-open-lab",
    description:
      "Sensors, servos and the RoboFarm rover. Beginners welcome — you will wire a sensor and read it over serial.",
    kind: "workshop",
    startsInDays: 12,
    startHour: 15,
    durationHours: 2,
    location: "Robotics Room, Workshop Block",
    capacity: 20,
    status: "scheduled",
  },
  {
    title: "Internal Hackathon: Build for Mangu",
    slug: "build-for-mangu",
    description:
      "One day, one problem from the school, one working prototype. Teams of three. Judges include teachers and club alumni.",
    kind: "hackathon",
    startsInDays: 21,
    startHour: 8,
    durationHours: 9,
    location: "Assembly Hall",
    capacity: 60,
    status: "scheduled",
  },
  {
    title: "Term 2 Showcase",
    slug: "term-2-showcase",
    description:
      "Members presented the AI study assistant, RoboFarm and BarakaPay to the whole school. Photos and demos are in the project archive.",
    kind: "showcase",
    startsInDays: -14,
    startHour: 14,
    durationHours: 3,
    location: "Assembly Hall",
    capacity: 120,
    status: "done",
  },
];

export type SeedProject = {
  owner: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  techStack: string;
  repoUrl: string;
  demoUrl: string;
  status: "idea" | "recruiting" | "in_progress" | "paused" | "completed";
  openToCollab: boolean;
};

export const projects: SeedProject[] = [
  {
    owner: "mariach",
    title: "AI Study Assistant",
    slug: "ai-study-assistant",
    summary:
      "Turns class notes into adaptive quizzes and explains weak spots in plain English and Swahili.",
    description:
      "Revision in Kenyan schools is mostly pen, paper and past papers. There is no feedback loop: you do not know what you do not know until the exam.\n\nWe built a study companion that reads your notes, chunks and embeds them, then quizzes you on the parts you keep missing. Explanations are generated in English and Swahili.\n\nCurrent state: piloted with two forms. Next step is a teacher dashboard and offline caching for weak networks.",
    techStack: "React, Python, FastAPI, TensorFlow, Firebase",
    repoUrl: "https://github.com/mang-u-codes",
    demoUrl: "",
    status: "in_progress",
    openToCollab: true,
  },
  {
    owner: "ferguson",
    title: "School Management System",
    slug: "school-management-system",
    summary:
      "Attendance, grades and fee tracking in one interface built for a Kenyan school office.",
    description:
      "The school office runs on paper registers and spreadsheets. Attendance, grades and fees live in three places that never agree.\n\nThis project gives staff one interface: mark attendance, record grades, track fees. It is offline-first because the connection is not always there, with a USSD fallback for fee balances.\n\nPiloted in one department; end-of-term reporting dropped from days to hours.",
    techStack: "React, Node, Postgres, USSD",
    repoUrl: "https://github.com/mang-u-codes",
    demoUrl: "",
    status: "in_progress",
    openToCollab: true,
  },
  {
    owner: "victor",
    title: "Mang'u Orbit",
    slug: "mangu-orbit",
    summary:
      "A CanSat telemetry stack streaming altitude and rotation to a ground-station dashboard.",
    description:
      "Students learn physics from textbooks but never measure the forces they read about.\n\nMang'u Orbit is an ESP32-based CanSat that logs altitude, rotation and temperature and radios telemetry to a React ground station. The first launch at a regional competition recovered clean data from apogee.\n\nNext: a second sensor board and a reusable launch checklist for the club.",
    techStack: "C++, Arduino, ESP32, React",
    repoUrl: "https://github.com/mang-u-codes",
    demoUrl: "",
    status: "completed",
    openToCollab: false,
  },
  {
    owner: "ryan",
    title: "BarakaPay",
    slug: "barakapay",
    summary:
      "USSD-first micro-loan ledger for student cooperatives — works on a feature phone with no internet.",
    description:
      "Student cooperatives manage small loans on paper. Tracking who owes what is chaos, and most students do not have smartphones.\n\nBarakaPay is a loan ledger that works over USSD: any feature phone can check a balance or request a small advance. A Go backend exposes the USSD gateway; treasurers use a simple web admin.\n\nTwo cooperatives now run their loans on it, with repayments tracked in real time.",
    techStack: "Go, Postgres, USSD",
    repoUrl: "https://github.com/mang-u-codes",
    demoUrl: "",
    status: "completed",
    openToCollab: true,
  },
  {
    owner: "xavier",
    title: "RoboFarm",
    slug: "robofarm",
    summary:
      "An autonomous greenhouse rover that seeds, waters and watches crops with computer vision.",
    description:
      "The school greenhouse gets watered inconsistently and problems are spotted late.\n\nRoboFarm is a small rover: a Rust control layer on a Raspberry Pi, OpenCV for vision, ROS for movement, and a dashboard to review what it saw. It waters on a schedule and flags wilting plants.\n\nCurrent challenge: navigating around hoses without crushing seedlings. We are recruiting a mechanical lead.",
    techStack: "Rust, ROS, OpenCV, Python",
    repoUrl: "https://github.com/mang-u-codes",
    demoUrl: "",
    status: "recruiting",
    openToCollab: true,
  },
  {
    owner: "martin",
    title: "Shader Lab",
    slug: "shader-lab",
    summary:
      "An open WebGL playground where members publish liquid-surface shaders and GLSL experiments.",
    description:
      "Graphics feels like magic students cannot touch. They read about shaders but never write one that ships.\n\nShader Lab is a React + Three.js playground with a live GLSL editor, a gallery and per-shader permalinks. Dozens of student experiments are published; the liquid-surface effect on the club site started here.\n\nNext: a weekly shader challenge and a gallery page for the public site.",
    techStack: "React, Three.js, GLSL",
    repoUrl: "https://github.com/mang-u-codes",
    demoUrl: "",
    status: "in_progress",
    openToCollab: true,
  },
];

export type SeedCommunity = {
  name: string;
  slug: string;
  description: string;
  icon: string;
  category: string;
  rules: string;
};

export const communities: SeedCommunity[] = [
  {
    name: "The Lab",
    slug: "the-lab",
    description:
      "General club talk: announcements, build logs, questions that do not fit anywhere else.",
    icon: "✶",
    category: "General",
    rules: "Be kind. Stay on topic. No personal data. Share what you tried before asking for help.",
  },
  {
    name: "Web Guild",
    slug: "web-guild",
    description: "HTML, CSS, JavaScript, React and everything that runs in a browser.",
    icon: "◧",
    category: "Web",
    rules: "Post code in fences. Link the repo. Explain the problem, not just the error.",
  },
  {
    name: "AI & Data",
    slug: "ai-data",
    description: "Models, datasets, notebooks and the honest evaluation of both.",
    icon: "◉",
    category: "AI",
    rules: "Share the dataset source. Report limitations. No private data in examples.",
  },
  {
    name: "Robotics Bay",
    slug: "robotics-bay",
    description: "Sensors, motors, wiring diagrams and the rover that keeps eating hoses.",
    icon: "⬡",
    category: "Robotics",
    rules: "Safety first. Photograph wiring before you change it. Put tools back.",
  },
  {
    name: "Game Dev",
    slug: "game-dev",
    description: "Mechanics, shaders, sprites and playable experiments.",
    icon: "◈",
    category: "Games",
    rules: "Playtest other people's builds before asking for feedback on yours.",
  },
];

export type SeedPost = {
  author: string;
  community: string;
  title: string;
  body: string;
  kind: "text" | "question" | "code" | "project" | "announcement";
  code?: string;
  language?: string;
  tags: string;
  pinned?: boolean;
  hoursAgo: number;
  votes: number;
  comments: Array<{ author: string; body: string; hoursAgo: number; accepted?: boolean }>;
};

export const posts: SeedPost[] = [
  {
    author: "victor",
    community: "the-lab",
    title: "What are you shipping this week?",
    body:
      "Friday demo rule: show something that works, even if it is small. A login screen, a sensor reading, a bug you finally fixed.\n\nReply with one line and a link if you have one. I will go first: RoboFarm now stops before the hose instead of dragging it across the bed.",
    kind: "announcement",
    tags: "demo, weekly",
    pinned: true,
    hoursAgo: 5,
    votes: 7,
    comments: [
      {
        author: "xavier",
        body: "It stops, but it takes a three-point turn. Working on the turn radius this weekend.",
        hoursAgo: 4,
      },
      {
        author: "titus",
        body: "I have a playable movement prototype for the one-button game. Very ugly, very fun.",
        hoursAgo: 3,
      },
      {
        author: "martin",
        body: "New liquid shader on Shader Lab. It finally reacts to the mouse without tearing.",
        hoursAgo: 2,
      },
    ],
  },
  {
    author: "titus",
    community: "web-guild",
    title: "Why does my Python loop print a blank line?",
    body:
      "I am reading names from a file and printing them with a label. Every second line is blank. I tried adding `print()` at the end and it got worse.\n\nHere is the loop:\n\n```python\nfor line in open(\"names.txt\"):\n    print(\"Member:\", line)\n```",
    kind: "question",
    tags: "python, files, beginner",
    hoursAgo: 9,
    votes: 4,
    comments: [
      {
        author: "ryan",
        body: "`line` still includes the newline at the end of each line. `print` adds another one. Use `line.strip()`.",
        hoursAgo: 8,
        accepted: true,
      },
      {
        author: "titus",
        body: "That fixed it. Thank you. I did not know the newline was part of the string.",
        hoursAgo: 7,
      },
      {
        author: "mariach",
        body: "Also use `with open(...) as f:` so the file closes even if something fails.",
        hoursAgo: 6,
      },
    ],
  },
  {
    author: "ferguson",
    community: "web-guild",
    title: "My first React app: a revision timer",
    body:
      "Built a Pomodoro-style timer for revision. You pick a subject, it counts 25 minutes, and it logs the session to localStorage.\n\nThe part I am proud of: the timer keeps running when you switch tabs because it stores the end timestamp instead of counting down in setInterval. Learned that from the React docs.\n\nFeedback welcome, especially on the mobile layout.",
    kind: "project",
    code: "const endAt = Date.now() + 25 * 60 * 1000;\nconst remaining = Math.max(0, endAt - Date.now());",
    language: "javascript",
    tags: "react, build, timer",
    hoursAgo: 26,
    votes: 6,
    comments: [
      {
        author: "martin",
        body: "The layout holds at 360px. One thing: the start button jumps when the timer text changes width. Give it a fixed min-width.",
        hoursAgo: 22,
      },
      {
        author: "victor",
        body: "Nice. Add a subject filter and this becomes a real study tracker.",
        hoursAgo: 20,
      },
    ],
  },
  {
    author: "martin",
    community: "game-dev",
    title: "Shader Lab is live — write GLSL in the browser",
    body:
      "The playground now has a live editor, a gallery and permalinks. No install: open it, change a number, see the surface move.\n\nStart with the liquid shader and try changing the noise frequency. Post your version here with a screenshot.",
    kind: "project",
    tags: "glsl, threejs, graphics",
    hoursAgo: 30,
    votes: 8,
    comments: [
      {
        author: "ferguson",
        body: "The permalink works on my phone. That is impressive for a WebGL page.",
        hoursAgo: 28,
      },
      {
        author: "titus",
        body: "I broke it in four different ways. Excellent tool.",
        hoursAgo: 25,
      },
    ],
  },
  {
    author: "ryan",
    community: "the-lab",
    title: "Git cheat sheet for Tuesday",
    body:
      "For everyone coming to the workshop, here are the five commands we will use most:\n\n```bash\ngit status\ngit add .\ngit commit -m \"what changed\"\ngit pull --rebase\ngit push\n```\n\nWe will also practise undoing a commit and fixing a merge conflict. Bring a repo you do not mind breaking.",
    kind: "text",
    code: "git status\ngit add .\ngit commit -m \"what changed\"\ngit pull --rebase\ngit push",
    language: "bash",
    tags: "git, workshop",
    hoursAgo: 48,
    votes: 5,
    comments: [
      {
        author: "francesc",
        body: "Can we cover `.gitignore` too? My node_modules keeps showing up.",
        hoursAgo: 40,
      },
    ],
  },
  {
    author: "xavier",
    community: "robotics-bay",
    title: "RoboFarm update: it watered every plant",
    body:
      "First full run without a human refilling the tank. It covered all twelve beds, stopped at the hose once, and flagged two plants with yellow leaves.\n\nStill to fix: the pump is noisy and the rover is slow on the gravel path. The vision model is only right about seven times out of ten, so we are collecting more images this week.",
    kind: "project",
    tags: "robotics, robo farm, opencv",
    hoursAgo: 54,
    votes: 6,
    comments: [
      {
        author: "mariach",
        body: "Send me the false positives. We can fine-tune the last layer on the new images.",
        hoursAgo: 50,
      },
      {
        author: "victor",
        body: "Seven out of ten is honest. Publish that number, not a nicer one.",
        hoursAgo: 49,
      },
    ],
  },
  {
    author: "francesc",
    community: "ai-data",
    title: "Which AI course should I start with?",
    body:
      "I finished the Python path and want to go deeper into machine learning. There are too many courses. Should I start with Kaggle Learn, the Google ML Crash Course, or a book?\n\nI learn best by building, not by watching videos.",
    kind: "question",
    tags: "ai, learning, advice",
    hoursAgo: 60,
    votes: 3,
    comments: [
      {
        author: "mariach",
        body: "Kaggle Learn's intro to ML, then build the Titanic notebook. When it works, break it and fix it. Skip the long video courses for now.",
        hoursAgo: 58,
        accepted: true,
      },
      {
        author: "wahome",
        body: "Whatever you pick, keep a notebook of every model and score. It becomes your portfolio.",
        hoursAgo: 55,
      },
    ],
  },
  {
    author: "wahome",
    community: "web-guild",
    title: "Code snippet: binary search in ten lines",
    body:
      "Binary search is the pattern people get wrong in contests. Here is the version I use. Copy it, change the comparison, and test it on an empty list and a one-item list.",
    kind: "code",
    code:
      "def binary_search(nums, target):\n    low, high = 0, len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1",
    language: "python",
    tags: "algorithms, binary search, contest",
    hoursAgo: 72,
    votes: 9,
    comments: [
      {
        author: "titus",
        body: "Why `low <= high` and not `low < high`?",
        hoursAgo: 70,
      },
      {
        author: "wahome",
        body: "With `<` you skip the final candidate when the list has one item left. Test `[7]` and target 7.",
        hoursAgo: 69,
      },
    ],
  },
];

export type SeedResource = {
  title: string;
  url: string;
  description: string;
  category: string;
  kind: string;
  pinned?: boolean;
  tags?: string[];
  popularity?: number;
};

const baseResources: SeedResource[] = [
  {
    title: "Python Documentation",
    url: "https://docs.python.org/3/",
    description: "The official tutorial and library reference. Start with the tutorial, not the language reference.",
    category: "Foundations",
    kind: "docs",
    pinned: true,
  },
  {
    title: "MDN JavaScript Guide",
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
    description: "The clearest explanation of JavaScript on the internet.",
    category: "Web",
    kind: "guide",
    pinned: true,
  },
  {
    title: "React Learn",
    url: "https://react.dev/learn",
    description: "Components, state and effects from the React team.",
    category: "Web",
    kind: "guide",
  },
  {
    title: "Git Reference",
    url: "https://git-scm.com/docs",
    description: "Every command, with examples. Bookmark it before the workshop.",
    category: "Tools",
    kind: "docs",
  },
  {
    title: "TensorFlow Tutorials",
    url: "https://www.tensorflow.org/tutorials",
    description: "Build and train your first neural network, including image classification.",
    category: "AI & Data",
    kind: "tutorial",
  },
  {
    title: "Kaggle Learn",
    url: "https://www.kaggle.com/learn",
    description: "Short, practical micro-courses on pandas, machine learning and deep learning.",
    category: "AI & Data",
    kind: "course",
    pinned: true,
  },
  {
    title: "LeetCode",
    url: "https://leetcode.com/",
    description: "Daily algorithm practice. Start with the easy two-pointer and array problems.",
    category: "Practice",
    kind: "practice",
  },
  {
    title: "Codeforces",
    url: "https://codeforces.com/",
    description: "Competitive programming contests and editorials. Do not start here; build a base first.",
    category: "Practice",
    kind: "practice",
  },
  {
    title: "Three.js Documentation",
    url: "https://threejs.org/docs/",
    description: "3D in the browser: scenes, cameras, materials and shaders.",
    category: "Graphics",
    kind: "docs",
  },
  {
    title: "The Odin Project",
    url: "https://www.theodinproject.com/",
    description: "A free, project-based full-stack curriculum if you want a longer path.",
    category: "Web",
    kind: "course",
  },
];


const bookResources: SeedResource[] = [
  {
    title: "Advanced Penetration Testing",
    tags: ["penetration-testing", "security"],
    popularity: 70,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/XYnUsXbvrWPqdPbN.pdf",
    description:
      "A hands-on guide for learning penetration-testing methods in authorised lab environments. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Penetration Testing",
    kind: "book",
  },
  {
    title: "Art Of Intel x86 Assembly",
    tags: ["assembly", "low-level"],
    popularity: 60,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/nhCylHAIrFNSRgnN.pdf",
    description:
      "A low-level reference for understanding processors, memory, assembly and machine behaviour. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Systems & Assembly",
    kind: "book",
  },
  {
    title: "Attack and Defend Linux Privilege Escalation Tech of 2016",
    tags: ["linux", "privilege-escalation"],
    popularity: 65,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/krpRKrfsSIeaNgDL.pdf",
    description:
      "A focused Linux reference for auditing permissions and hardening systems you own or are authorised to test. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Linux & Privilege Escalation",
    kind: "book",
  },
  {
    title: "Automate The Boring Stuff With Python",
    tags: ["python", "automation"],
    popularity: 85,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/xcrofLHMdiwxGJzo.pdf",
    description:
      "A practical reference for building Python fluency and small, useful programs. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Foundations & Python",
    kind: "book",
  },
  {
    title: "Basic Linux Privilege Escalation",
    tags: ["linux", "privilege-escalation"],
    popularity: 60,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/UdaHRZlqZTpkDgLs.pdf",
    description:
      "A focused Linux reference for auditing permissions and hardening systems you own or are authorised to test. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Linux & Privilege Escalation",
    kind: "book",
  },
  {
    title: "Black Hat Python Python Programming for Hackers and Pentesters",
    tags: ["python", "security"],
    popularity: 75,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/XzwnrRZXmvGJTgep.pdf",
    description:
      "A practical reference for building Python fluency and small, useful programs. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Foundations & Python",
    kind: "book",
  },
  {
    title: "Bug Hunter Diary",
    tags: ["bug-bounty", "security"],
    popularity: 60,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/OEpvkccDyKZDntCp.pdf",
    description:
      "A security reference for understanding threats, defensive thinking and responsible testing. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Cybersecurity & Ethical Hacking",
    kind: "book",
  },
  {
    title: "Gray Hat Hacking The Ethical Hackers Handbook 2nd Edition",
    tags: ["ethical-hacking", "security"],
    popularity: 65,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/kcZfJwffQzRqmGgE.pdf",
    description:
      "A security reference for understanding threats, defensive thinking and responsible testing. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Cybersecurity & Ethical Hacking",
    kind: "book",
  },
  {
    title: "Gray Hat Hacking The Ethical Hackers Handbook 3rd edition",
    tags: ["ethical-hacking", "security"],
    popularity: 68,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/UkbeojmLiBVTgchx.pdf",
    description:
      "A security reference for understanding threats, defensive thinking and responsible testing. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Cybersecurity & Ethical Hacking",
    kind: "book",
  },
  {
    title:
      "Hacking Exposed Sixth Edition Network Security Secrets and Solutions",
    tags: ["network-security", "security"],
    popularity: 72,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/IlukISmcfIVgfVqp.pdf",
    description:
      "A security reference for understanding threats, defensive thinking and responsible testing. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Cybersecurity & Ethical Hacking",
    kind: "book",
  },
  {
    title: "Hacking For Dummies 3rd Edition",
    tags: ["ethical-hacking", "beginners"],
    popularity: 55,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/jWJgDekqEBOaKkdT.pdf",
    description:
      "A security reference for understanding threats, defensive thinking and responsible testing. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Cybersecurity & Ethical Hacking",
    kind: "book",
  },
  {
    title: "Hacking The Art of Exploitation",
    tags: ["exploitation", "security"],
    popularity: 70,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/IUHHZjkqrQFoyITM.pdf",
    description:
      "A security reference for understanding threats, defensive thinking and responsible testing. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Cybersecurity & Ethical Hacking",
    kind: "book",
  },
  {
    title: "Hacking The Next Generation",
    tags: ["security"],
    popularity: 50,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/HVBoFTGDoCsXiIPd.pdf",
    description:
      "A security reference for understanding threats, defensive thinking and responsible testing. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Cybersecurity & Ethical Hacking",
    kind: "book",
  },
  {
    title: "Inside Cyber Warfare",
    tags: ["cyber-warfare", "security"],
    popularity: 58,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/JctSYGaOcpsLyrdR.pdf",
    description:
      "A security reference for understanding threats, defensive thinking and responsible testing. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Cybersecurity & Ethical Hacking",
    kind: "book",
  },
  {
    title: "Intel 64 and IA-32 Architectures",
    tags: ["assembly", "architecture"],
    popularity: 55,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/rerovLJuvBbHjBZg.pdf",
    description:
      "A low-level reference for understanding processors, memory, assembly and machine behaviour. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Systems & Assembly",
    kind: "book",
  },
  {
    title: "Learning Python Network Programming",
    tags: ["python", "networking"],
    popularity: 62,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/vdHdzgIiCMFHQUrC.pdf",
    description:
      "A practical reference for building Python fluency and small, useful programs. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Foundations & Python",
    kind: "book",
  },
  {
    title: "Metasploit",
    tags: ["metasploit", "penetration-testing"],
    popularity: 78,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/NGVTVukluIeUgIwQ.pdf",
    description:
      "A hands-on guide for learning penetration-testing methods in authorised lab environments. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Penetration Testing",
    kind: "book",
  },
  {
    title: "Offensive Security's Complete Guide to Alpha",
    tags: ["penetration-testing", "security"],
    popularity: 74,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/hfiLMGAddwTQsHCS.pdf",
    description:
      "A hands-on guide for learning penetration-testing methods in authorised lab environments. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Penetration Testing",
    kind: "book",
  },
  {
    title: "Practical Reverse Engineering",
    tags: ["reverse-engineering", "malware"],
    popularity: 66,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/PFSkWAAPoqhINfjx.pdf",
    description:
      "A technical guide to examining binaries, malware and compiled programs responsibly. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Reverse Engineering",
    kind: "book",
  },
  {
    title: "Programming from the Ground Up",
    tags: ["programming", "assembly"],
    popularity: 58,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/VnKRfKAdwSFIILUn.pdf",
    description:
      "A practical reference for building Python fluency and small, useful programs. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Foundations & Python",
    kind: "book",
  },
  {
    title: "Python 2.1 Bible",
    tags: ["python", "reference"],
    popularity: 45,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/vLuLGvLYtjfxLTMO.pdf",
    description:
      "A practical reference for building Python fluency and small, useful programs. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Foundations & Python",
    kind: "book",
  },
  {
    title: "Python Penetration Testing Essentials",
    tags: ["python", "penetration-testing"],
    popularity: 70,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/zmxzsmSeCQejOslw.pdf",
    description:
      "A hands-on guide for learning penetration-testing methods in authorised lab environments. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Penetration Testing",
    kind: "book",
  },
  {
    title: "Python Pocket Reference, 5th Edition",
    tags: ["python", "reference"],
    popularity: 52,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/CEMApZQRbweUWBXC.pdf",
    description:
      "A practical reference for building Python fluency and small, useful programs. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Foundations & Python",
    kind: "book",
  },
  {
    title: "Reverse Engineering Malicious Code Tips",
    tags: ["reverse-engineering", "malware"],
    popularity: 60,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/dXwKUNxjcCbghwzv.pdf",
    description:
      "A technical guide to examining binaries, malware and compiled programs responsibly. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Reverse Engineering",
    kind: "book",
  },
  {
    title: "Reversing Secrets of Reverse Engineering",
    tags: ["reverse-engineering"],
    popularity: 58,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/EBJkkIMwfYwNjvOz.pdf",
    description:
      "A technical guide to examining binaries, malware and compiled programs responsibly. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Reverse Engineering",
    kind: "book",
  },
  {
    title: "The Basics of Hacking and Penetration Testing, Second Edition",
    tags: ["penetration-testing", "beginners"],
    popularity: 65,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/XXhlrSitXPeZvybt.pdf",
    description:
      "A hands-on guide for learning penetration-testing methods in authorised lab environments. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Penetration Testing",
    kind: "book",
  },
  {
    title: "The Basics of Hacking and Penetration Testing",
    tags: ["penetration-testing", "beginners"],
    popularity: 60,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/TVITggfblVfivfed.pdf",
    description:
      "A hands-on guide for learning penetration-testing methods in authorised lab environments. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Penetration Testing",
    kind: "book",
  },
  {
    title: "The Hacker Playbook Practical Guide To Penetration Testing",
    tags: ["penetration-testing", "practical"],
    popularity: 72,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/VkghSPIkDgbRIGnP.pdf",
    description:
      "A hands-on guide for learning penetration-testing methods in authorised lab environments. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Penetration Testing",
    kind: "book",
  },
  {
    title: "The Holy Book of X86 v1",
    tags: ["assembly", "x86"],
    popularity: 50,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/BMExYKEgnGfQjpll.pdf",
    description:
      "A low-level reference for understanding processors, memory, assembly and machine behaviour. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Systems & Assembly",
    kind: "book",
  },
  {
    title: "The Holy Book of X86 v2",
    tags: ["assembly", "x86"],
    popularity: 50,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/SvTxeoXoGGdwHVKO.pdf",
    description:
      "A low-level reference for understanding processors, memory, assembly and machine behaviour. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Systems & Assembly",
    kind: "book",
  },
  {
    title: "Violent Python A Cookbook for Hackers Forensic Ana",
    tags: ["python", "forensics", "security"],
    popularity: 68,
    url: "https://files.manuscdn.com/user_upload_by_module/session_file/310519664079197443/TfwFwLjOjJSmzwaU.pdf",
    description:
      "A practical reference for building Python fluency and small, useful programs. Use it alongside the ManguCodes lessons and only on systems where you have permission.",
    category: "Foundations & Python",
    kind: "book",
  },
];

export const resources: SeedResource[] = [...baseResources, ...bookResources];

export const releases = [
  {
    version: "1.0.0",
    title: "The lab in your pocket",
    notes:
      "First public release. Learning paths, practice with an auto-judge, contests, projects, events and the club community — all in one app.",
  },
];
