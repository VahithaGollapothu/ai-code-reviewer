/**
 * Auto-detects the programming language of a given code snippet.
 * Supports: python, java, c, cpp, javascript, typescript, go, php.
 */
export function detectLanguage(code, fileName = '') {
  if (fileName) {
    const ext = fileName.split('.').pop().toLowerCase();
    const extMap = {
      py: 'python',
      java: 'java',
      c: 'c',
      cpp: 'cpp',
      cc: 'cpp',
      h: 'c',
      hpp: 'cpp',
      js: 'javascript',
      jsx: 'javascript',
      ts: 'typescript',
      tsx: 'typescript',
      go: 'go',
      php: 'php'
    };
    if (extMap[ext]) return extMap[ext];
  }

  if (!code || typeof code !== 'string') return 'javascript';

  const cleanCode = code.trim();

  // PHP
  if (cleanCode.startsWith('<?php') || cleanCode.includes('<?php') || cleanCode.includes('$_GET') || cleanCode.includes('$_POST')) {
    return 'php';
  }

  // Go
  if (/package\s+\w+/.test(cleanCode) && /func\s+/.test(cleanCode)) {
    return 'go';
  }

  // C++ vs C
  if (cleanCode.includes('#include')) {
    if (cleanCode.includes('std::') || cleanCode.includes('iostream') || cleanCode.includes('vector<') || cleanCode.includes('class ') || cleanCode.includes('cout <<') || cleanCode.includes('cin >>')) {
      return 'cpp';
    }
    return 'c';
  }

  // Python
  if ((cleanCode.includes('def ') || cleanCode.includes('import ')) && 
      (cleanCode.includes('print ') || cleanCode.includes('print(') || cleanCode.includes('elif ') || cleanCode.includes('\n    ') || cleanCode.includes(':\n'))) {
    // Make sure it doesn't look like TS/JS import
    if (!cleanCode.includes('const ') && !cleanCode.includes('let ') && !cleanCode.includes('import {') && !cleanCode.includes('};')) {
      return 'python';
    }
  }

  // Java
  if (cleanCode.includes('public class ') || (cleanCode.includes('System.out.print') && cleanCode.includes('public static void main'))) {
    return 'java';
  }

  // TypeScript vs JavaScript
  if (cleanCode.includes('const ') || cleanCode.includes('let ') || cleanCode.includes('var ') || cleanCode.includes('function ') || cleanCode.includes('console.log')) {
    // TS features: type annotations, interfaces, public/private keywords, generics
    if (cleanCode.includes('interface ') || 
        cleanCode.includes('type ') || 
        cleanCode.includes(': number') || 
        cleanCode.includes(': string') || 
        cleanCode.includes(': boolean') || 
        cleanCode.includes(': any') || 
        cleanCode.includes(': void') || 
        /as\s+[A-Z]\w+/.test(cleanCode) || 
        /private\s+\w+/.test(cleanCode) || 
        /public\s+\w+/.test(cleanCode)) {
      return 'typescript';
    }
    return 'javascript';
  }

  // Default fallback
  return 'javascript';
}

export const SUPPORTED_LANGUAGES = [
  { id: 'python', name: 'Python', ext: '.py' },
  { id: 'javascript', name: 'JavaScript', ext: '.js' },
  { id: 'typescript', name: 'TypeScript', ext: '.ts' },
  { id: 'java', name: 'Java', ext: '.java' },
  { id: 'cpp', name: 'C++', ext: '.cpp' },
  { id: 'c', name: 'C', ext: '.c' },
  { id: 'go', name: 'Go', ext: '.go' },
  { id: 'php', name: 'PHP', ext: '.php' },
];
