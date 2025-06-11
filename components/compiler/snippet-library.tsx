"use client"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { X, Search, Code, Copy, Check } from "lucide-react"

interface Snippet {
  id: string
  title: string
  description: string
  code: string
  tags: string[]
}

interface SnippetLibraryProps {
  isOpen: boolean
  onClose: () => void
  language: string
  onInsert: (code: string) => void
}

export const SnippetLibrary = ({ isOpen, onClose, language, onInsert }: SnippetLibraryProps) => {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const snippets: Record<string, Snippet[]> = {
    python: [
      {
        id: "hello-world",
        title: "Hello World",
        description: "Basic hello world program",
        code: `print("Hello, World!")`,
        tags: ["basic", "output"],
      },
      {
        id: "input-handling",
        title: "Input Handling",
        description: "Get user input and process it",
        code: `name = input("Enter your name: ")
age = int(input("Enter your age: "))
print(f"Hello {name}, you are {age} years old!")`,
        tags: ["input", "variables"],
      },
      {
        id: "file-io",
        title: "File I/O",
        description: "Read and write files",
        code: `# Writing to a file
with open("example.txt", "w") as file:
    file.write("Hello, World!")

# Reading from a file
with open("example.txt", "r") as file:
    content = file.read()
    print(content)`,
        tags: ["file", "io"],
      },
      {
        id: "sorting",
        title: "Bubble Sort",
        description: "Implementation of bubble sort algorithm",
        code: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr

# Example usage
numbers = [64, 34, 25, 12, 22, 11, 90]
sorted_numbers = bubble_sort(numbers.copy())
print("Sorted array:", sorted_numbers)`,
        tags: ["algorithm", "sorting"],
      },
      {
        id: "class-example",
        title: "Class Definition",
        description: "Basic class with methods",
        code: `class Person:
    def __init__(self, name, age):
        self.name = name
        self.age = age
    
    def introduce(self):
        return f"Hi, I'm {self.name} and I'm {self.age} years old"
    
    def have_birthday(self):
        self.age += 1
        print(f"Happy birthday! {self.name} is now {self.age}")

# Example usage
person = Person("Alice", 25)
print(person.introduce())
person.have_birthday()`,
        tags: ["oop", "class"],
      },
    ],
    java: [
      {
        id: "hello-world",
        title: "Hello World",
        description: "Basic hello world program",
        code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
        tags: ["basic", "output"],
      },
      {
        id: "input-handling",
        title: "Scanner Input",
        description: "Get user input using Scanner",
        code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        
        System.out.print("Enter your name: ");
        String name = scanner.nextLine();
        
        System.out.print("Enter your age: ");
        int age = scanner.nextInt();
        
        System.out.println("Hello " + name + ", you are " + age + " years old!");
        
        scanner.close();
    }
}`,
        tags: ["input", "scanner"],
      },
      {
        id: "array-sorting",
        title: "Array Sorting",
        description: "Sort an array using Arrays.sort()",
        code: `import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] numbers = {64, 34, 25, 12, 22, 11, 90};
        
        System.out.println("Original array: " + Arrays.toString(numbers));
        
        Arrays.sort(numbers);
        
        System.out.println("Sorted array: " + Arrays.toString(numbers));
    }
}`,
        tags: ["array", "sorting"],
      },
    ],
    javascript: [
      {
        id: "hello-world",
        title: "Hello World",
        description: "Basic hello world program",
        code: `console.log("Hello, World!");`,
        tags: ["basic", "output"],
      },
      {
        id: "function-example",
        title: "Function Declaration",
        description: "Basic function with parameters",
        code: `function greet(name, age) {
    return \`Hello \${name}, you are \${age} years old!\`;
}

// Example usage
const message = greet("Alice", 25);
console.log(message);`,
        tags: ["function", "template-literals"],
      },
    ],
    cpp: [
      {
        id: "hello-world",
        title: "Hello World",
        description: "Basic hello world program",
        code: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`,
        tags: ["basic", "output"],
      },
    ],
  }

  const currentSnippets = snippets[language] || []
  const categories = ["all", ...Array.from(new Set(currentSnippets.flatMap((s) => s.tags)))]

  const filteredSnippets = currentSnippets.filter((snippet) => {
    const matchesSearch =
      snippet.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      snippet.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      snippet.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesCategory = selectedCategory === "all" || snippet.tags.includes(selectedCategory)

    return matchesSearch && matchesCategory
  })

  const copySnippet = async (snippet: Snippet) => {
    await navigator.clipboard.writeText(snippet.code)
    setCopiedId(snippet.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center space-x-3">
                <Code className="w-6 h-6 text-orange-400" />
                <h2 className="text-xl font-bold text-white">Code Snippets</h2>
                <span className="text-sm text-gray-400 capitalize">({language})</span>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {/* Search and Filters */}
            <div className="p-6 border-b border-white/10 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search snippets..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={cn(
                      "px-3 py-1 rounded-full text-sm transition-colors capitalize",
                      selectedCategory === category
                        ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                        : "bg-zinc-800 text-gray-400 border border-white/10 hover:bg-zinc-700",
                    )}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* Snippets List */}
            <div className="p-6 overflow-y-auto max-h-96">
              {filteredSnippets.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  <Code className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No snippets found matching your criteria</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredSnippets.map((snippet) => (
                    <motion.div
                      key={snippet.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-black/30 border border-white/10 rounded-lg p-4 hover:bg-black/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-white mb-1">{snippet.title}</h3>
                          <p className="text-sm text-gray-400">{snippet.description}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => copySnippet(snippet)}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                            title="Copy to clipboard"
                          >
                            {copiedId === snippet.id ? (
                              <Check className="w-4 h-4 text-green-400" />
                            ) : (
                              <Copy className="w-4 h-4 text-gray-400" />
                            )}
                          </button>
                          <button
                            onClick={() => onInsert(snippet.code)}
                            className="px-3 py-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-lg hover:bg-orange-500/30 transition-colors text-sm"
                          >
                            Insert
                          </button>
                        </div>
                      </div>

                      <div className="bg-black/50 rounded-lg p-3 font-mono text-sm text-gray-300 overflow-x-auto">
                        <pre>{snippet.code}</pre>
                      </div>

                      <div className="flex flex-wrap gap-1 mt-3">
                        {snippet.tags.map((tag) => (
                          <span key={tag} className="px-2 py-1 bg-zinc-800 text-gray-400 rounded text-xs">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
