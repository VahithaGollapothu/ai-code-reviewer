/**
 * A highly realistic mock AI review engine that inspects code
 * structure and generates dynamic code reviews, metrics, and explanations.
 */
export function analyzeCodeLocally(code, language) {
  const lines = code.split('\n');
  const suggestions = [];
  let score = 85; // Base score
  let criticalCount = 0;
  let warningCount = 0;
  let infoCount = 0;

  // Trackers for code quality metrics
  let nestingLevel = 0;
  let maxNesting = 0;
  let functionCount = 0;
  let loopsCount = 0;
  let variablesDeclared = [];
  const dependencyLinks = [];

  // Parse code line by line to detect metrics and potential issues
  lines.forEach((lineText, index) => {
    const lineNum = index + 1;
    const trimmed = lineText.trim();

    // Track Nesting (for complexity)
    if (trimmed.includes('{')) nestingLevel++;
    if (trimmed.includes('}')) {
      nestingLevel = Math.max(0, nestingLevel - 1);
    }
    if (nestingLevel > maxNesting) maxNesting = nestingLevel;

    // Detect Functions
    if (
      trimmed.startsWith('function ') || 
      trimmed.startsWith('def ') || 
      /public\s+[\w<>]+\s+\w+\s*\(/.test(trimmed) || 
      /func\s+\w+\s*\(/.test(trimmed) ||
      (trimmed.includes('const ') && trimmed.includes('=>'))
    ) {
      functionCount++;
      // Try to extract function name
      const funcNameMatch = trimmed.match(/(?:def|function|func|\s)\s*([a-zA-Z0-9_]+)\s*[\(|=>]/);
      if (funcNameMatch && funcNameMatch[1]) {
        dependencyLinks.push({ from: 'Entrypoint', to: funcNameMatch[1] });
      }
    }

    // Detect Loops
    if (trimmed.startsWith('for ') || trimmed.startsWith('while ') || trimmed.startsWith('for(') || trimmed.startsWith('while(')) {
      loopsCount++;
    }

    // 1. Infinite Loops
    if (trimmed.includes('while (true)') || trimmed.includes('while(true)') || trimmed.includes('for (;;)') || trimmed.includes('for(;;)')) {
      suggestions.push({
        line: lineNum,
        category: 'bug',
        severity: 'critical',
        title: 'Potential Infinite Loop',
        description: 'An infinite loop was detected. Ensure there is a guaranteed break condition or return statement within the loop body to prevent thread blocking and memory lockups.',
        originalCode: lineText,
        optimizedCode: lineText.replace(/true|;;/, '/* check condition */ active && !shouldStop'),
        fixDescription: 'Add a controlled active flag or termination check instead of literal true.'
      });
      criticalCount++;
      score -= 15;
    }

    // 2. Memory Leaks (JS/TS)
    if (['javascript', 'typescript'].includes(language)) {
      if (trimmed.includes('.addEventListener(') && !code.includes('.removeEventListener(')) {
        suggestions.push({
          line: lineNum,
          category: 'performance',
          severity: 'warning',
          title: 'Memory Leak: Uncleaned Event Listener',
          description: 'An event listener is registered, but no corresponding removeEventListener call was found. This can prevent garbage collection and cause memory leaks, especially in single-page applications.',
          originalCode: lineText,
          optimizedCode: `${lineText}\n  // Don't forget to cleanup:\n  // window.removeEventListener('scroll', handler);`,
          fixDescription: 'Store the handler reference and call removeEventListener in a cleanup hook or destructor.'
        });
        warningCount++;
        score -= 5;
      }

      if (trimmed.includes('setInterval(') && !code.includes('clearInterval(')) {
        suggestions.push({
          line: lineNum,
          category: 'performance',
          severity: 'warning',
          title: 'Memory Leak: Uncleared Interval Timer',
          description: 'setInterval is used without a visible clearInterval. Ongoing intervals run indefinitely in the background and drain memory resources.',
          originalCode: lineText,
          optimizedCode: `const intervalId = ${trimmed}\n// Clean up later: clearInterval(intervalId);`,
          fixDescription: 'Capture the interval ID and clear it when the component/module unmounts.'
        });
        warningCount++;
        score -= 5;
      }
    }

    // 3. Security (eval)
    if (trimmed.includes('eval(')) {
      suggestions.push({
        line: lineNum,
        category: 'security',
        severity: 'critical',
        title: 'Severe Security Risk: Use of eval()',
        description: 'The eval() function executes arbitrary text as code. This introduces high susceptibility to Cross-Site Scripting (XSS) and remote code execution vulnerabilities.',
        originalCode: lineText,
        optimizedCode: '// Use JSON.parse() or lookup maps instead of eval()',
        fixDescription: 'Replace eval() with safe alternatives like JSON.parse() or bracket notations.'
      });
      criticalCount++;
      score -= 20;
    }

    // 4. Null Pointer / Unsafe Access
    if (['javascript', 'typescript'].includes(language)) {
      // Regex check for deep access like obj.user.profile without optional chaining
      const dotAccessMatch = trimmed.match(/(\w+\.\w+\.\w+)/);
      if (dotAccessMatch && !trimmed.includes('?.') && !trimmed.includes('&&') && !trimmed.startsWith('console.')) {
        suggestions.push({
          line: lineNum,
          category: 'bug',
          severity: 'warning',
          title: 'Null Pointer Risk: Deep Object Access',
          description: 'Unsafe deep property access. If any parent object in the chain is undefined or null, this will throw a TypeError and crash execution.',
          originalCode: dotAccessMatch[0],
          optimizedCode: dotAccessMatch[0].replace(/\./g, '?.'),
          fixDescription: 'Use optional chaining (?.) or defensive null checks.'
        });
        warningCount++;
        score -= 4;
      }
    }

    // 5. Empty catch block
    if (trimmed.includes('catch') && (trimmed.includes('{}') || trimmed.includes('{ }') || (lines[index+1] && lines[index+1].trim() === '}'))) {
      suggestions.push({
        line: lineNum,
        category: 'style',
        severity: 'info',
        title: 'Empty Catch Block',
        description: 'An exception is caught but completely ignored. Silencing errors makes debugging difficult and hides functional failures.',
        originalCode: lineText,
        optimizedCode: `catch (error) {\n  console.error("Error handled: ", error);\n}`,
        fixDescription: 'Log the error or trigger a fallback state.'
      });
      infoCount++;
      score -= 2;
    }

    // 6. Python mutable default arguments
    if (language === 'python' && trimmed.includes('def ') && (trimmed.includes('=[]') || trimmed.includes('={}'))) {
      suggestions.push({
        line: lineNum,
        category: 'bug',
        severity: 'warning',
        title: 'Mutable Default Argument',
        description: 'In Python, default arguments are evaluated once when the function is defined. Using mutable objects like lists [] or dictionaries {} as defaults share instances across all function calls.',
        originalCode: lineText,
        optimizedCode: lineText.replace(/=\[\]/g, '=None').replace(/=\{\}/g, '=None') + '\n    # Inside function:\n    # if arg is None: arg = []',
        fixDescription: 'Use None as the default value and initialize the mutable object inside the function body.'
      });
      warningCount++;
      score -= 6;
    }

    // 7. C++ resource leak / raw pointers
    if (['c', 'cpp'].includes(language)) {
      if (trimmed.includes('new ') && !code.includes('delete ')) {
        suggestions.push({
          line: lineNum,
          category: 'performance',
          severity: 'critical',
          title: 'Memory Leak: Unreleased Heap Resource',
          description: 'Memory allocated dynamically on the heap via new has no matching delete statement, leading to persistent memory leaks.',
          originalCode: lineText,
          optimizedCode: `// Use smart pointers instead:\n// std::unique_ptr<Type> ptr = std::make_unique<Type>();`,
          fixDescription: 'Use modern RAII/smart pointers (std::unique_ptr, std::shared_ptr) or ensure delete is called.'
        });
        criticalCount++;
        score -= 10;
      }
    }
  });

  // Algorithm Specific Detections
  const lowercaseCode = code.toLowerCase();
  
  // Naive Fibonacci recursion
  if (lowercaseCode.includes('def fib') || lowercaseCode.includes('function fib')) {
    if (code.includes('fib(n-1)') || code.includes('fib(n - 1)')) {
      suggestions.push({
        line: 1,
        category: 'performance',
        severity: 'warning',
        title: 'Naive Recursive Fibonacci (O(2^N))',
        description: 'This recursive implementation runs in exponential time complexity O(2^N) due to redundant overlapping subproblems. Dynamic programming, memoization, or simple iteration will optimize it to O(N).',
        originalCode: 'return fib(n-1) + fib(n-2)',
        optimizedCode: 'def fib_memo(n, memo={}):\n    if n in memo: return memo[n]\n    if n <= 1: return n\n    memo[n] = fib_memo(n-1, memo) + fib_memo(n-2, memo)\n    return memo[n]',
        fixDescription: 'Apply memoization/caching to store computed values.'
      });
      warningCount++;
      score -= 8;
    }
  }

  // Bubble sort detection
  if (lowercaseCode.includes('bubble') && (lowercaseCode.includes('sort') || lowercaseCode.includes('swap'))) {
    suggestions.push({
      line: 1,
      category: 'performance',
      severity: 'info',
      title: 'Inefficient Sorting Algorithm',
      description: 'Bubble sort runs in O(N^2) average and worst-case time complexity. For production systems or large arrays, use highly optimized sorting strategies like Quick Sort, Merge Sort, or built-in sort structures.',
      originalCode: '/* Bubble Sort loop */',
      optimizedCode: '/* Use native array.sort() or quicksort */',
      fixDescription: 'Replace custom bubble sort with language standard sorting features.'
    });
    infoCount++;
    score -= 3;
  }

  // Dynamic Complexity calculations based on parses
  const cyclomaticComplexity = Math.max(1, loopsCount * 2 + functionCount + (maxNesting > 2 ? maxNesting * 2 : 0));
  const maintainabilityIndex = Math.min(100, Math.max(20, Math.round(100 - (cyclomaticComplexity * 1.5) - (suggestions.length * 3))));
  const cognitiveComplexity = Math.max(0, loopsCount + maxNesting);
  const estimatedBugs = parseFloat((suggestions.length * 0.4 + (cyclomaticComplexity > 15 ? 1 : 0)).toFixed(1));

  // Cap score between 10 and 100
  score = Math.max(10, Math.round(score));

  // Generate Dependency Map items
  if (dependencyLinks.length === 0) {
    dependencyLinks.push({ from: 'Entrypoint', to: 'Main Logic' });
    dependencyLinks.push({ from: 'Main Logic', to: 'Utility Helpers' });
  } else {
    // connect function dependencies
    for (let i = 0; i < dependencyLinks.length - 1; i++) {
      dependencyLinks.push({ from: dependencyLinks[i].to, to: dependencyLinks[i+1].to });
    }
  }

  // Generate code explanations
  const beginnerExplanation = `This code is written in ${language.toUpperCase()}. At its core, it tries to perform instructions sequentially. It defines ${functionCount} function(s) and handles loops ${loopsCount} times. Some of these structures might run repeatedly, which is normal for computers, but we need to watch out for 'infinite loops' (where the computer gets stuck forever) and 'memory leaks' (where the computer forgets to throw away garbage data, making the system slow). We found ${suggestions.length} potential area(s) to improve.`;

  const stepByStep = [
    `Imports or parses modules, setting up environment parameters.`,
    `Allocates memory structures and starts executing instructions.`,
    `Runs functions and loops to process inputs (cyclomatic complexity: ${cyclomaticComplexity}).`,
    `Returns the processed values and finishes executing.`
  ];

  const timeComplexity = cyclomaticComplexity > 10 ? 'O(N^2) - Quadratic' : loopsCount > 0 ? 'O(N) - Linear' : 'O(1) - Constant';
  const spaceComplexity = code.includes('new ') || code.includes('[]') || code.includes('{}') ? 'O(N) - Linear allocation' : 'O(1) - Constant';

  return {
    score,
    metrics: {
      cyclomaticComplexity,
      maintainabilityIndex,
      cognitiveComplexity,
      estimatedBugs
    },
    suggestions,
    counts: {
      critical: criticalCount,
      warning: warningCount,
      info: infoCount,
      total: suggestions.length
    },
    explanation: {
      beginner: beginnerExplanation,
      technical: `The codebase executes procedural/functional patterns in ${language}. It consists of ${functionCount} entry blocks and a nesting depth of ${maxNesting}. Static structure analysis highlights code complexity metrics with an index of ${maintainabilityIndex}%, which indicates reasonable ${maintainabilityIndex > 70 ? 'high' : 'medium'} maintainability. Main bottlenecks reside in nested statement blocks and resource handlers.`,
      stepByStep,
      timeComplexity,
      spaceComplexity,
      useCases: `This type of logic is standard in data processing pipelines, web API routing controllers, and client-side view management widgets.`,
      dependencies: dependencyLinks
    }
  };
}
