export const LANGUAGES: { value: string; label: string }[] = [
  { value: "python", label: "Python" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "cpp", label: "C++" },
  { value: "c", label: "C" },
  { value: "java", label: "Java" },
  { value: "csharp", label: "C#" },
  { value: "go", label: "Go" },
  { value: "ruby", label: "Ruby" },
  { value: "php", label: "PHP" },
  { value: "rust", label: "Rust" },
  { value: "kotlin", label: "Kotlin" },
  { value: "swift", label: "Swift" },
];

const TEMPLATES: Record<string, string> = {
  python: `# ManguCodes judge
# Read all input, then print your answer.
import sys

data = sys.stdin.read().strip()
print(data)
`,
  javascript: `// ManguCodes judge
const fs = require("fs");
const data = fs.readFileSync(0, "utf8").trim();

console.log(data);
`,
  typescript: `// ManguCodes judge
const fs = require("fs");
const data: string = fs.readFileSync(0, "utf8").trim();

console.log(data);
`,
  cpp: `// ManguCodes judge
#include <iostream>
#include <string>
using namespace std;

int main() {
    string line;
    getline(cin, line);
    cout << line << endl;
    return 0;
}
`,
  c: `// ManguCodes judge
#include <stdio.h>

int main() {
    char line[1024];
    if (fgets(line, sizeof(line), stdin)) {
        printf("%s", line);
    }
    return 0;
}
`,
  java: `// ManguCodes judge
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String line = scanner.hasNextLine() ? scanner.nextLine() : "";
        System.out.println(line);
    }
}
`,
  csharp: `// ManguCodes judge
using System;

class Program {
    static void Main() {
        string line = Console.ReadLine() ?? "";
        Console.WriteLine(line);
    }
}
`,
  go: `// ManguCodes judge
package main

import (
    "bufio"
    "fmt"
    "os"
)

func main() {
    scanner := bufio.NewScanner(os.Stdin)
    if scanner.Scan() {
        fmt.Println(scanner.Text())
    }
}
`,
  ruby: `# ManguCodes judge
data = STDIN.read.strip
puts data
`,
  php: `<?php
// ManguCodes judge
$data = trim(stream_get_contents(STDIN));
echo $data . "\\n";
`,
  rust: `// ManguCodes judge
use std::io::{self, Read};

fn main() {
    let mut data = String::new();
    io::stdin().read_to_string(&mut data).unwrap();
    print!("{}", data.trim());
}
`,
  kotlin: `// ManguCodes judge
import java.util.Scanner

fun main() {
    val scanner = Scanner(System.\`in\`)
    val line = if (scanner.hasNextLine()) scanner.nextLine() else ""
    println(line)
}
`,
  swift: `// ManguCodes judge
import Foundation

let data = readLine() ?? ""
print(data)
`,
};

export function starterFor(language: string): string {
  return TEMPLATES[language] ?? TEMPLATES.python;
}

export function languageLabel(value: string): string {
  return LANGUAGES.find((language) => language.value === value)?.label ?? value;
}
